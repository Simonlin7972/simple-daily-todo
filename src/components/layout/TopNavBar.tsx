import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MobileMenu } from "../MobileMenu";
import { Link, useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { UserCircle } from "lucide-react";
import { generateSampleTodos } from '../../utils/todoUtils';

interface TopNavBarProps {
  currentTime: string;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({ currentTime }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timeZoneAbbr = new Date().toLocaleTimeString('en-US', { timeZoneName: 'short' }).split(' ')[2];

  const [setTodos] = useState<Todo[]>([]);
  const [setCompletedTodos] = useState<Todo[]>([]);

  const addSampleData = () => {
    generateSampleTodos(setTodos, setCompletedTodos);
  };

  const onReset = () => {
    // Logic to reset data
  };

  return (
    <header className="fixed pl-1 pr-0 top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
      <div className="relative flex h-16 items-center px-4">
        {/* Left side placeholder to balance the layout */}
        <div className="flex-1 flex items-center">
          {/* You can add left-side elements here if needed */}
        </div>

        {/* Centered App Title */}
        <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center justify-center">
          <Link to="/" className="flex items-center justify-center">
            <span className="font-['Pacifico'] text-2xl font-bold text-primary whitespace-nowrap">{t('appTitle')}</span>
          </Link>
        </div>

        {/* Right side elements */}
        <div className="flex-1 flex items-center justify-end space-x-4">
          <span className="text-sm hidden md:inline">
            {currentTime}
            <span className="ml-1 text-muted-foreground text-xs">
              ({timeZoneAbbr})
            </span>
          </span>
          <div className="hidden md:flex items-center space-x-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate('/profile')}
              className="w-10 h-10"
            >
              <UserCircle className="h-[1.2rem] w-[1.2rem]" />
              <span className="sr-only">{t('profile')}</span>
            </Button>
          </div>
          <MobileMenu 
            currentTime={`${currentTime} (${timeZoneAbbr})`}
            onAddData={addSampleData} 
            onReset={onReset} 
            setTodos={setTodos} 
            setCompletedTodos={setCompletedTodos} 
          />
        </div>
      </div>
    </header>
  );
};
