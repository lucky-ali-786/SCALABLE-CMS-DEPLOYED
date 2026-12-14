import React from 'react';
import { useOutletContext } from 'react-router-dom';
import LandingShowcase from '../src/components/LandingShowcase.jsx';

export default function About() {
  const outletContext = useOutletContext() || {};
  return <LandingShowcase onOpenPalette={outletContext.openPalette} />;
}
