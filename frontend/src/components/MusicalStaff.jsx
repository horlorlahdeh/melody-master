const MusicalStaff = ({ targetNotes, currentPitch }) => {
  const notePositions = {
    'C4': 5, 'D4': 4.5, 'E4': 4, 'F4': 3.5, 'G4': 3, 'A4': 2.5, 'B4': 2,
    'C5': 1.5, 'D5': 1, 'E5': 0.5, 'F5': 0, 'G5': -0.5
  };

  return (
    <div className="bg-white p-6 rounded-3xl border-2 border-[#1E1B4B] shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)] max-w-4xl mx-auto">
      <h3 className="text-xl font-bold text-[#1E1B4B] mb-4 text-center">Target Notes</h3>
      
      <div className="relative h-32" data-testid="musical-staff">
        {/* Staff lines */}
        <svg className="w-full h-full">
          {[0, 1, 2, 3, 4].map((line) => (
            <line
              key={line}
              x1="0"
              y1={20 + line * 20}
              x2="100%"
              y2={20 + line * 20}
              className="staff-line"
            />
          ))}

          {/* Draw target notes */}
          {targetNotes.map((note, index) => {
            const position = notePositions[note.pitch] || 3;
            const x = 80 + index * 100;
            const y = position * 20 + 10;
            const isCurrentNote = currentPitch === note.pitch;

            return (
              <g key={index}>
                {/* Note head */}
                <ellipse
                  cx={x}
                  cy={y}
                  rx="10"
                  ry="8"
                  className="note-head"
                  style={{
                    fill: isCurrentNote ? '#00CC66' : '#2E9AFF',
                    transform: isCurrentNote ? 'scale(1.2)' : 'scale(1)',
                    transformOrigin: `${x}px ${y}px`,
                    transition: 'all 200ms'
                  }}
                />
                {/* Note stem */}
                <line
                  x1={x + 9}
                  y1={y}
                  x2={x + 9}
                  y2={y - 30}
                  className="note-stem"
                />
                {/* Note label */}
                <text
                  x={x}
                  y={y + 45}
                  textAnchor="middle"
                  className="text-xs font-bold"
                  fill="#1E1B4B"
                >
                  {note.pitch}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Current pitch indicator */}
      {currentPitch && (
        <div className="mt-4 text-center">
          <span className="inline-block bg-[#E6F4FF] px-4 py-2 rounded-full border-2 border-[#2E9AFF]">
            <span className="text-sm text-[#475569] mr-2">Singing:</span>
            <span className="font-bold text-[#2E9AFF]">{currentPitch}</span>
          </span>
        </div>
      )}
    </div>
  );
};

export default MusicalStaff;