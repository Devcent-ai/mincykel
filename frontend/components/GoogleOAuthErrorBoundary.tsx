"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class GoogleOAuthErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Only catch errors related to Google OAuth provider
    if (
      error.message.includes("client_id") ||
      error.message.includes("GoogleOAuthProvider") ||
      error.message.includes("useGoogleLogin")
    ) {
      console.warn("Google OAuth not configured:", error.message);
      return;
    }
    // Re-throw other errors
    throw error;
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback || this.props.children;
    }

    return this.props.children;
  }
}

