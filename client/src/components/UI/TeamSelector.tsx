import React from "react";
import { useBridgeGame, Team } from "../../lib/stores/useBridgeGame";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Button } from "./button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

export default function TeamSelector() {
  const { pendingDiceEffect, applySelectedTeamEffect, setPendingDiceEffect } = useBridgeGame();
  const [selectedTeamId, setSelectedTeamId] = React.useState<string>("");
  const [autoSelectTimer, setAutoSelectTimer] = React.useState<number>(0);

  // Debug logging
  React.useEffect(() => {
    console.log('TEAM SELECTOR STATE CHANGE:', {
      pendingDiceEffect: !!pendingDiceEffect,
      needsTeamSelection: pendingDiceEffect?.needsTeamSelection,
      availableTeams: pendingDiceEffect?.availableTeams?.length,
      selectedTeamId
    });
  }, [pendingDiceEffect, selectedTeamId]);

  // Auto-select timer
  React.useEffect(() => {
    if (pendingDiceEffect?.needsTeamSelection) {
      setAutoSelectTimer(20);
      
      const countdown = setInterval(() => {
        setAutoSelectTimer(prev => {
          if (prev <= 1) {
            clearInterval(countdown);
            // Auto-select random team using setTimeout to avoid render issues
            setTimeout(() => {
              const randomTeamId = pendingDiceEffect.availableTeams[
                Math.floor(Math.random() * pendingDiceEffect.availableTeams.length)
              ]?.id;
              if (randomTeamId) {
                applySelectedTeamEffect(randomTeamId);
              }
            }, 0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(countdown);
    }
  }, [pendingDiceEffect?.needsTeamSelection, pendingDiceEffect?.availableTeams, applySelectedTeamEffect]);

  console.log('TEAM SELECTOR RENDER CHECK:', {
    hasPendingDiceEffect: !!pendingDiceEffect,
    needsTeamSelection: pendingDiceEffect?.needsTeamSelection,
    selectionType: pendingDiceEffect?.selectionType,
    diceResult: pendingDiceEffect?.diceResult
  });

  if (!pendingDiceEffect?.needsTeamSelection) {
    console.log('TEAM SELECTOR NOT SHOWING - Missing pending dice effect');
    return null;
  }

  const getEffectDescription = () => {
    switch (pendingDiceEffect.selectionType) {
      case 'steal':
        return "🔄 Robar 1 tabla de otro equipo para tu equipo";
      case 'give':
        return "🤝 Tu equipo gana 1 tabla + el equipo seleccionado gana 1 tabla";
      case 'switch':
        return "↔️ Intercambiar TODAS las tablas entre tu equipo y el equipo seleccionado";
      case 'donate':
        return "🎁 Dar 1 tabla nueva al equipo seleccionado (no pierdes tablas)";
      default:
        return "Seleccionar equipo objetivo";
    }
  };

  const getDiceIcon = (value: number) => {
    const icons = { 1: "🎯", 2: "🔄", 3: "🤝", 4: "↔️", 5: "❌", 6: "🎁" };
    return icons[value as keyof typeof icons] || "🎲";
  };

  const handleConfirmSelection = () => {
    if (selectedTeamId) {
      setAutoSelectTimer(0); // Clear timer when manually confirming
      console.log('CONFIRMING TEAM SELECTION:', {
        selectedTeamId,
        pendingDiceEffect,
        availableTeams: pendingDiceEffect?.availableTeams
      });
      applySelectedTeamEffect(selectedTeamId);
      // Reset selection after applying
      setSelectedTeamId("");
    } else {
      console.log('NO TEAM SELECTED - cannot confirm');
    }
  };

  const handleCancel = () => {
    setAutoSelectTimer(0); // Clear timer when cancelling
    console.log('Cancelling team selection');
    setPendingDiceEffect(null);
  };

  const getTeamColor = (color: string) => {
    const colorMap: { [key: string]: string } = {
      'rojo': '#ef4444',
      'azul': '#3b82f6', 
      'verde': '#22c55e',
      'amarillo': '#eab308',
      'púrpura': '#a855f7',
      'naranja': '#f97316'
    };
    return colorMap[color.toLowerCase()] || '#6b7280';
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-[9999] pointer-events-auto">
      <Card className="bg-black/90 border-4 border-yellow-400 max-w-md w-full mx-4 relative pointer-events-auto">
        <CardHeader>
          <CardTitle className="text-yellow-400 text-center flex items-center justify-center gap-2">
            <span className="text-3xl">{getDiceIcon(pendingDiceEffect.diceResult)}</span>
            <span>Resultado: {pendingDiceEffect.diceResult}</span>
          </CardTitle>
          <p className="text-cyan-300 text-center text-sm">
            {getEffectDescription()}
          </p>
          {/* Auto-select countdown timer */}
          <div className="text-red-400 text-center text-sm font-bold animate-pulse bg-red-900/20 rounded p-2 border border-red-600">
            ⏰ Selección automática en: {autoSelectTimer}s
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div>
            <label className="text-white text-sm font-bold mb-3 block">
              Selecciona el equipo objetivo:
            </label>
            
            <div className="grid gap-2">
              {pendingDiceEffect.availableTeams.map((team: Team) => (
                <button
                  key={team.id}
                  onClick={() => {
                    console.log('TEAM BUTTON CLICKED:', {
                      teamId: team.id,
                      teamColor: team.color,
                      currentSelected: selectedTeamId
                    });
                    setSelectedTeamId(team.id);
                  }}
                  type="button"
                  className={`
                    flex items-center gap-3 p-3 rounded border-2 transition-all cursor-pointer pointer-events-auto
                    ${selectedTeamId === team.id 
                      ? 'border-yellow-400 bg-yellow-400/20 text-yellow-300' 
                      : 'border-gray-600 bg-gray-800 text-white hover:bg-gray-700 hover:border-gray-500'
                    }
                  `}
                >
                  <div 
                    className="w-4 h-4 rounded-full border border-gray-400 flex-shrink-0"
                    style={{ backgroundColor: getTeamColor(team.color) }}
                  />
                  <div className="flex-1 text-left">
                    <div className="font-bold">Equipo {team.color}</div>
                    <div className="text-xs text-gray-400">
                      {team.planksToIsland} tablas de {team.distanceToIsland}
                    </div>
                  </div>
                  {selectedTeamId === team.id && (
                    <div className="text-yellow-400 text-lg">✓</div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {pendingDiceEffect.selectionType === 'steal' && (
            <div className="bg-red-900/30 border border-red-600 rounded p-2">
              <p className="text-red-300 text-xs">
                ⚠️ Si el equipo seleccionado no tiene tablas, perderás este efecto.
              </p>
            </div>
          )}

          {pendingDiceEffect.selectionType === 'donate' && (
            <div className="bg-orange-900/30 border border-orange-600 rounded p-2">
              <p className="text-orange-300 text-xs">
                ⚠️ Necesitas al menos 1 tabla para poder donar.
              </p>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={handleConfirmSelection}
              disabled={!selectedTeamId}
              className={`flex-1 font-bold transition-all ${
                selectedTeamId 
                  ? 'bg-green-600 hover:bg-green-500 text-white cursor-pointer' 
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed'
              }`}
              type="button"
            >
              ✓ Confirmar Selección
            </Button>
            
            <Button
              onClick={handleCancel}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white"
              type="button"
            >
              ✗ Cancelar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}