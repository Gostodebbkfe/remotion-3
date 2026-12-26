/** Luz principal (sol) com sombra + luz de preenchimento quente: sombras nítidas em cel-shading. */
export function Lights() {
  return (
    <>
      <ambientLight intensity={0.22} />
      <hemisphereLight args={["#fff3dc", "#9a7a55", 0.25]} />
      <directionalLight
        position={[-5, 8, 6]}
        intensity={1.7}
        color="#fff1d6"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-bias={-0.0008}
      />
    </>
  );
}
