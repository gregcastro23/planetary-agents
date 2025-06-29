'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink, AlertCircle, ChefHat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function AlchmKitchenPage() {
  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold text-center mb-4">Alchm Kitchen</h1>
      <p className="text-center mb-8 max-w-2xl mx-auto">
        The Menu of the Moment in the Stars and Elements - A culinary fusion of astrological wisdom and elemental gastronomy.
      </p>

      <div className="max-w-4xl mx-auto space-y-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            The Alchm Kitchen application cannot be embedded directly due to security settings. 
            Please use the button below to access the live site in a new tab.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2 text-2xl">
              <ChefHat className="h-8 w-8" />
              Live Alchm Kitchen Application
            </CardTitle>
            <CardDescription>
              Experience the full Alchm Kitchen with real-time astrological culinary insights
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-950/20 dark:to-yellow-950/20 p-8 rounded-lg border-2 border-dashed border-orange-200 dark:border-orange-800">
              <div className="text-6xl mb-4">🍽️✨</div>
              <h3 className="text-xl font-semibold mb-2">Stellar Gastronomy Awaits</h3>
              <p className="text-muted-foreground mb-4">
                Discover recipes aligned with planetary energies and elemental balance
              </p>
              <Button asChild size="lg" className="gap-2">
                <a
                  href="https://v0-alchm-kitchen.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-4 w-4" />
                  Enter Alchm Kitchen
                </a>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="p-4 rounded-lg bg-red-50 dark:bg-red-950/20">
                <div className="text-2xl mb-2">🔥</div>
                <div className="font-semibold">Fire Element</div>
                <div className="text-muted-foreground">Spicy, energizing dishes</div>
              </div>
              <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/20">
                <div className="text-2xl mb-2">💧</div>
                <div className="font-semibold">Water Element</div>
                <div className="text-muted-foreground">Cooling, flowing preparations</div>
              </div>
              <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950/20">
                <div className="text-2xl mb-2">🌱</div>
                <div className="font-semibold">Earth Element</div>
                <div className="text-muted-foreground">Grounding, substantial meals</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>About Alchm Kitchen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              The Alchm Kitchen represents a unique fusion of astrological timing, elemental balance, and culinary arts. 
              By aligning meal preparation and consumption with celestial energies, we create not just nourishment for 
              the body, but harmony for the spirit.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-2">Elemental Cuisine</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• <strong>Fire</strong>: Spicy, warming dishes for energy and action</li>
                  <li>• <strong>Water</strong>: Cooling, flowing preparations for emotion and intuition</li>
                  <li>• <strong>Air</strong>: Light, airy textures for mental clarity and communication</li>
                  <li>• <strong>Earth</strong>: Grounding, substantial meals for stability and manifestation</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Planetary Influences</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• <strong>Solar</strong>: Golden, vibrant ingredients for vitality</li>
                  <li>• <strong>Lunar</strong>: Seasonal, cyclical preparations for emotional balance</li>
                  <li>• <strong>Mercurial</strong>: Quick, versatile dishes for adaptability</li>
                  <li>• <strong>Venusian</strong>: Beautiful, harmonious presentations for love and beauty</li>
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-semibold mb-2">Features Available in the Live App</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                <ul className="space-y-1">
                  <li>• Real-time planetary recipe suggestions</li>
                  <li>• Elemental meal planning</li>
                  <li>• Astrological cooking timers</li>
                  <li>• Seasonal ingredient guides</li>
                </ul>
                <ul className="space-y-1">
                  <li>• Moon phase meal recommendations</li>
                  <li>• Planetary hours for cooking</li>
                  <li>• Elemental balance calculators</li>
                  <li>• Celestial flavor profiles</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 