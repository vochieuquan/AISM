import { Component, lazy, Suspense, useEffect, useState } from 'react';
import './FlowerHeroScene.css';

const FlowerThreeScene = lazy(() => import('./FlowerThreeScene'));

class SceneErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('Flower hero WebGL scene failed:', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function FlowerScenePoster() {
  return (
    <div className="flower-scene-poster" aria-hidden="true">
      <span className="poster-petal poster-petal-one" />
      <span className="poster-petal poster-petal-two" />
      <span className="poster-petal poster-petal-three" />
      <span className="poster-petal poster-petal-four" />
      <span className="poster-petal poster-petal-five" />
      <span className="poster-flower-center" />
      <span className="poster-stem" />
    </div>
  );
}

function canRenderWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

export default function FlowerHeroScene() {
  const [capability, setCapability] = useState({ webgl: false, motion: true });

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 700px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateCapability = () => {
      const cores = navigator.hardwareConcurrency || 4;
      setCapability({
        webgl: canRenderWebGL() && !mobileQuery.matches && cores > 2,
        motion: !motionQuery.matches,
      });
    };
    updateCapability();
    mobileQuery.addEventListener('change', updateCapability);
    motionQuery.addEventListener('change', updateCapability);
    return () => {
      mobileQuery.removeEventListener('change', updateCapability);
      motionQuery.removeEventListener('change', updateCapability);
    };
  }, []);

  return (
    <div className={`flower-scene-stage ${capability.webgl ? 'flower-scene-stage-live' : ''}`} aria-hidden="true">
      <FlowerScenePoster />
      {capability.webgl && (
        <SceneErrorBoundary fallback={<FlowerScenePoster />}>
          <Suspense fallback={null}>
            <FlowerThreeScene motionEnabled={capability.motion} />
          </Suspense>
        </SceneErrorBoundary>
      )}
    </div>
  );
}
