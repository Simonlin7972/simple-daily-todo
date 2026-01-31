import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Home, Check, Play, Pause, RotateCcw } from "lucide-react";
import { useTranslation } from 'react-i18next';
import useLocalStorage from '@/hooks/useLocalStorage';
import Confetti from 'react-confetti';
import { toast } from 'sonner';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  timestamp?: number;
  type?: 'section' | 'todo';
}

export const FocusPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [currentTask, setCurrentTask] = useState<string>('');
  const [currentTaskId, setCurrentTaskId] = useState<string>('');
  const [completedTodos, setCompletedTodos] = useLocalStorage<Todo[]>('completedTodos', []);
  const [todos, setTodos] = useLocalStorage<Todo[]>('todos', []);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    const handleTimerUpdate = (event: CustomEvent<{ 
      taskText: string; 
      taskId: string;
      time: number; 
      isRunning: boolean 
    }>) => {
      if (event.detail.taskText) {
        setCurrentTask(event.detail.taskText);
        setCurrentTaskId(event.detail.taskId);
        setIsRunning(event.detail.isRunning);
        setTime(event.detail.time);
      }
    };

    window.addEventListener('timerUpdate', handleTimerUpdate as EventListener);

    return () => {
      window.removeEventListener('timerUpdate', handleTimerUpdate as EventListener);
    };
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning) {
      interval = setInterval(() => {
        setTime(prevTime => prevTime + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
    window.dispatchEvent(new CustomEvent('toggleTimer', { 
      detail: { 
        taskText: currentTask,
        taskId: currentTaskId 
      } 
    }));
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTime(0);
    setCurrentTask('');
    setCurrentTaskId('');
  };

  const handleCompleteTask = () => {
    if (!currentTask || !currentTaskId) {
      toast.error("無法完成任務", {
        description: "當前沒有進行中的任務",
      });
      return;
    }

    try {
      const newCompletedTodo: Todo = {
        id: currentTaskId,
        text: currentTask,
        completed: true,
        timestamp: Date.now(),
        type: 'todo',
      };
      
      setCompletedTodos(prev => [newCompletedTodo, ...prev]);
      setTodos(prev => prev.map(todo => 
        todo.id === currentTaskId 
          ? { ...todo, completed: true }
          : todo
      ));

      setShowConfetti(true);
      toast.success("🎉 太棒了！", {
        description: t('tasksCompletedCount', { count: 1 }),
        duration: 3000,
      });

      const timer = new Promise(resolve => setTimeout(resolve, 3000));
      timer.then(() => {
        setShowConfetti(false);
        resetTimer();
        navigate('/');
      });

    } catch (error) {
      console.error('Error completing task:', error);
      toast.error("發生錯誤", {
        description: "無法完成任務，請稍後再試",
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <>
      {showConfetti && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={200}
        />
      )}
      <div className="flex justify-center mt-12 md:mt-32 mx-6">
        <div className="flex flex-col items-center">
          <div className="flex flex-col items-center mb-12">
            {currentTask && (
              <>
                <span className="text-lg mb-2 text-muted-foreground">{t('focusMode')}</span>
                <span className="text-2xl md:text-3xl">{currentTask}</span>
              </>
            )}
          </div>
          <div className="w-96 h-96 rounded-full border-2 bg-muted border-primary flex flex-col items-center justify-center mb-12">
            <span className="text-7xl font-mono mb-3 mt-4">{formatTime(time)}</span>
            
            <div className="flex space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={toggleTimer}
                className={`w-16 h-16 rounded-full ${isRunning ? 'text-yellow-500' : 'text-green-500'}`}
              >
                {isRunning ? <Pause size={24} /> : <Play size={24} />}
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={resetTimer}
                disabled={time === 0}
                className="w-16 h-16 rounded-full"
              >
                <RotateCcw size={24} />
              </Button>
            </div>
          </div>

          <div className="flex space-x-4">
            <Button 
              variant="outline" 
              size="lg" 
              onClick={() => navigate('/')}
              className="w-40"
            >
              <Home className="mr-2 h-4" />
              {t('home')}
            </Button>
            <Button 
              size="lg"
              onClick={handleCompleteTask}
              className="w-40"
              disabled={!currentTask}
            >
              <Check className="mr-2 h-4" />
              {t('complete')}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}; 