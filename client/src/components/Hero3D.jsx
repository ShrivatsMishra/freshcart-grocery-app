import React, { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, OrbitControls, ContactShadows, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

// Stylized Red Apple
function Apple({ position = [0, 0, 0], scale = 1, rotation = [0, 0, 0] }) {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y += 0.005
    }
  })
  return (
    <group ref={ref} position={position} scale={scale} rotation={rotation}>
      {/* Apple body */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshPhysicalMaterial
          color="#e63946"
          roughness={0.15}
          metalness={0.1}
          clearcoat={0.9}
          clearcoatRoughness={0.1}
        />
      </mesh>
      {/* Stem */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.02, 0.03, 0.14, 8]} />
        <meshStandardMaterial color="#4a2810" roughness={0.8} />
      </mesh>
      {/* Leaf */}
      <mesh position={[0.07, 0.38, 0]} rotation={[0, 0, -0.6]}>
        <coneGeometry args={[0.08, 0.18, 5]} />
        <meshStandardMaterial color="#2d6a4f" roughness={0.3} />
      </mesh>
    </group>
  )
}

// Stylized Golden Orange / Citrus
function Orange({ position = [0, 0, 0], scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[0.32, 32, 32]} />
        <meshStandardMaterial color="#f77f00" roughness={0.35} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.31, 0]}>
        <cylinderGeometry args={[0.015, 0.02, 0.08, 8]} />
        <meshStandardMaterial color="#386641" roughness={0.7} />
      </mesh>
    </group>
  )
}

// Stylized Banana bunch
function Banana({ position = [0, 0, 0], scale = 1, rotation = [0, 0, 0] }) {
  return (
    <group position={position} scale={scale} rotation={rotation}>
      <mesh castShadow receiveShadow rotation={[0.4, 0.2, 0.7]}>
        <torusGeometry args={[0.42, 0.11, 16, 32, Math.PI * 0.75]} />
        <meshStandardMaterial color="#ffbe0b" roughness={0.25} metalness={0.05} />
      </mesh>
      <mesh position={[-0.32, 0.3, 0.05]} rotation={[0, 0, 0.5]}>
        <cylinderGeometry args={[0.03, 0.04, 0.12, 8]} />
        <meshStandardMaterial color="#588157" roughness={0.6} />
      </mesh>
    </group>
  )
}

// Stylized Milk Bottle
function MilkBottle({ position = [0, 0, 0], scale = 1, rotation = [0, 0, 0] }) {
  return (
    <group position={position} scale={scale} rotation={rotation}>
      {/* Bottle base */}
      <mesh castShadow receiveShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.24, 0.65, 32]} />
        <meshPhysicalMaterial
          color="#f8f9fa"
          roughness={0.1}
          transmission={0.4}
          thickness={0.5}
          ior={1.4}
          clearcoat={0.8}
        />
      </mesh>
      {/* Label band */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.225, 0.225, 0.28, 32]} />
        <meshStandardMaterial color="#52b788" roughness={0.4} />
      </mesh>
      {/* Cap */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.1, 16]} />
        <meshStandardMaterial color="#1b4332" roughness={0.3} metalness={0.2} />
      </mesh>
    </group>
  )
}

// Stylized Avocado
function Avocado({ position = [0, 0, 0], scale = 1, rotation = [0, 0, 0] }) {
  return (
    <group position={position} scale={scale} rotation={rotation}>
      <mesh castShadow receiveShadow scale={[0.8, 1.15, 0.8]}>
        <sphereGeometry args={[0.26, 24, 24]} />
        <meshStandardMaterial color="#2d6a4f" roughness={0.6} />
      </mesh>
    </group>
  )
}

// Stylized Cheese Wedge
function Cheese({ position = [0, 0, 0], scale = 1, rotation = [0, 0, 0] }) {
  return (
    <group position={position} scale={scale} rotation={rotation}>
      <mesh castShadow receiveShadow>
        <coneGeometry args={[0.34, 0.25, 3]} />
        <meshStandardMaterial color="#ffb703" roughness={0.2} metalness={0.05} />
      </mesh>
    </group>
  )
}

// Stylized Grocery Basket / Crate
function GroceryBasket() {
  const basketGroup = useRef()

  useFrame((state) => {
    if (basketGroup.current) {
      basketGroup.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.18
      basketGroup.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.3) * 0.08
    }
  })

  return (
    <group ref={basketGroup}>
      {/* Bottom crate base */}
      <RoundedBox args={[1.9, 0.18, 1.4]} radius={0.05} smoothness={4} position={[0, -0.45, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#9c6644" roughness={0.5} />
      </RoundedBox>

      {/* Crate wooden slats */}
      <RoundedBox args={[1.9, 0.12, 0.08]} radius={0.02} position={[0, -0.22, 0.68]} castShadow>
        <meshStandardMaterial color="#b08968" roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[1.9, 0.12, 0.08]} radius={0.02} position={[0, -0.05, 0.68]} castShadow>
        <meshStandardMaterial color="#b08968" roughness={0.4} />
      </RoundedBox>

      <RoundedBox args={[1.9, 0.12, 0.08]} radius={0.02} position={[0, -0.22, -0.68]} castShadow>
        <meshStandardMaterial color="#b08968" roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[1.9, 0.12, 0.08]} radius={0.02} position={[0, -0.05, -0.68]} castShadow>
        <meshStandardMaterial color="#b08968" roughness={0.4} />
      </RoundedBox>

      {/* Side slats */}
      <RoundedBox args={[0.08, 0.12, 1.4]} radius={0.02} position={[0.92, -0.22, 0]} castShadow>
        <meshStandardMaterial color="#b08968" roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[0.08, 0.12, 1.4]} radius={0.02} position={[0.92, -0.05, 0]} castShadow>
        <meshStandardMaterial color="#b08968" roughness={0.4} />
      </RoundedBox>

      <RoundedBox args={[0.08, 0.12, 1.4]} radius={0.02} position={[-0.92, -0.22, 0]} castShadow>
        <meshStandardMaterial color="#b08968" roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[0.08, 0.12, 1.4]} radius={0.02} position={[-0.92, -0.05, 0]} castShadow>
        <meshStandardMaterial color="#b08968" roughness={0.4} />
      </RoundedBox>

      {/* Handle arch */}
      <mesh position={[0, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.8, 0.045, 12, 32, Math.PI]} />
        <meshStandardMaterial color="#588157" metalness={0.6} roughness={0.2} />
      </mesh>

      {/* Grocery Items in Basket */}
      <Apple position={[-0.45, 0.12, 0.22]} scale={1.05} rotation={[0.2, 0.3, 0]} />
      <Apple position={[-0.2, 0.14, -0.2]} scale={0.9} rotation={[-0.1, 0.5, 0.2]} />
      <Orange position={[0.25, 0.08, 0.25]} scale={1.05} />
      <Orange position={[0.55, 0.06, -0.1]} scale={0.88} />
      <Banana position={[-0.4, 0.35, -0.05]} scale={1.0} rotation={[0.2, 0.8, -0.3]} />
      <MilkBottle position={[0.42, 0.28, -0.22]} scale={0.95} rotation={[0.05, -0.2, -0.05]} />
      <Cheese position={[0.02, 0.05, 0.32]} scale={0.9} rotation={[0, 0.6, 0]} />
      <Avocado position={[-0.6, 0.02, -0.32]} scale={1} rotation={[0.4, 0.2, 0.5]} />
    </group>
  )
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight
        position={[6, 8, 5]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-far={20}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      <pointLight position={[-5, 3, -4]} intensity={0.8} color="#95d5b2" />
      <pointLight position={[4, -2, 3]} intensity={0.5} color="#ffd166" />

      <Float speed={2.4} rotationIntensity={0.35} floatIntensity={0.65}>
        <GroceryBasket />
      </Float>

      <ContactShadows
        position={[0, -1.3, 0]}
        opacity={0.45}
        scale={6}
        blur={2.4}
        far={3}
      />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        maxPolarAngle={Math.PI / 2 + 0.1}
        minPolarAngle={Math.PI / 4}
      />
    </>
  )
}

export default function Hero3D() {
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return (
      <div className="hero3d-fallback">
        <div className="hero3d-fallback-icon">🧺</div>
        <p>Fresh Harvest Preview</p>
      </div>
    )
  }

  return (
    <div className="hero3d-container">
      <Canvas
        camera={{ position: [0, 1.4, 3.8], fov: 42 }}
        shadows
        gl={{ antialias: true, alpha: true }}
        onError={() => setHasError(true)}
      >
        <Scene />
      </Canvas>
      <div className="hero3d-badge">
        <span className="hero3d-badge-dot"></span>
        Interactive Harvest • Drag to Rotate
      </div>
    </div>
  )
}
