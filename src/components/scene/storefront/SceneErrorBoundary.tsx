"use client";

import { Component, type ReactNode } from "react";

type SceneErrorBoundaryProps = { fallback: ReactNode; children: ReactNode; onError?: () => void };
type SceneErrorBoundaryState = { hasError: boolean };

// If the 3D scene fails (for example, the GPU drops the WebGL context), show the fallback, not an error page.
export class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, SceneErrorBoundaryState> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
