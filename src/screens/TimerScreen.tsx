import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePomodoroStore } from '../store/taskStore';

export default function TimerScreen() {
  const {
    currentPomodoro, focusStats, remainingSeconds, isRunning, isBreak,
    loadCurrent, loadStats, startPomodoro, pausePomodoro, resumePomodoro, stopPomodoro, tick, cleanup,
  } = usePomodoroStore();

  const [showSettings, setShowSettings] = useState(false);
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    loadCurrent();
    loadStats();

    intervalRef.current = setInterval(() => {
      tick();
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      cleanup();
    };
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    startPomodoro(focusMinutes, breakMinutes);
    setShowSettings(false);
  };

  const handleStop = () => {
    Alert.alert('结束番茄钟', '完成了还是取消？', [
      { text: '取消这个番茄', onPress: () => stopPomodoro(false) },
      { text: '完成了！', onPress: () => stopPomodoro(true), style: 'destructive' },
      { text: '继续', style: 'cancel' },
    ]);
  };

  const progress = currentPomodoro
    ? (remainingSeconds / (currentPomodoro.duration_minutes * 60)) * 100
    : 100;

  return (
    <View style={styles.container}>
      {!currentPomodoro && showSettings ? (
        <View style={styles.settingsPanel}>
          <Text style={styles.settingsTitle}>设置番茄钟</Text>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>专注时间</Text>
            <View style={styles.settingControl}>
              <TouchableOpacity onPress={() => setFocusMinutes(Math.max(1, focusMinutes - 1))}>
                <Ionicons name="remove-circle" size={32} color="#6366f1" />
              </TouchableOpacity>
              <Text style={styles.settingValue}>{focusMinutes} 分钟</Text>
              <TouchableOpacity onPress={() => setFocusMinutes(Math.min(60, focusMinutes + 1))}>
                <Ionicons name="add-circle" size={32} color="#6366f1" />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>休息时间</Text>
            <View style={styles.settingControl}>
              <TouchableOpacity onPress={() => setBreakMinutes(Math.max(1, breakMinutes - 1))}>
                <Ionicons name="remove-circle" size={32} color="#6366f1" />
              </TouchableOpacity>
              <Text style={styles.settingValue}>{breakMinutes} 分钟</Text>
              <TouchableOpacity onPress={() => setBreakMinutes(Math.min(30, breakMinutes + 1))}>
                <Ionicons name="add-circle" size={32} color="#6366f1" />
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
            <Text style={styles.startBtnText}>开始专注</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.timerArea}>
          {currentPomodoro ? (
            <>
              <Text style={styles.statusText}>
                {isRunning ? '专注中...' : '已暂停'}
              </Text>
              <View style={styles.progressCircle}>
                <View style={[styles.progressRing, { width: `${progress}%` }]} />
                <Text style={styles.timerText}>{formatTime(remainingSeconds)}</Text>
                <Text style={styles.durationText}>
                  {currentPomodoro.duration_minutes} 分钟
                </Text>
              </View>
              <View style={styles.timerControls}>
                {isRunning ? (
                  <TouchableOpacity style={styles.controlBtn} onPress={pausePomodoro}>
                    <Ionicons name="pause" size={32} color="#fff" />
                    <Text style={styles.controlText}>暂停</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity style={styles.controlBtn} onPress={resumePomodoro}>
                    <Ionicons name="play" size={32} color="#fff" />
                    <Text style={styles.controlText}>继续</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={[styles.controlBtn, styles.stopBtn]} onPress={handleStop}>
                  <Ionicons name="stop" size={32} color="#fff" />
                  <Text style={styles.controlText}>结束</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.statusText}>准备开始</Text>
              <Text style={styles.timerText}>{formatTime(focusMinutes * 60)}</Text>
              <Text style={styles.durationText}>{focusMinutes} 分钟专注</Text>
              <TouchableOpacity
                style={[styles.controlBtn, { marginTop: 32 }]}
                onPress={handleStart}
              >
                <Ionicons name="play" size={32} color="#fff" />
                <Text style={styles.controlText}>开始</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.settingsLink}
                onPress={() => setShowSettings(true)}
              >
                <Text style={styles.settingsLinkText}>调整时间</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}

      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>今日专注</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={24} color="#6366f1" />
            <Text style={styles.statValue}>{focusStats?.total_minutes || 0}</Text>
            <Text style={styles.statLabel}>分钟</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="checkmark-circle-outline" size={24} color="#10b981" />
            <Text style={styles.statValue}>{focusStats?.completed_pomodoros || 0}</Text>
            <Text style={styles.statLabel}>个番茄</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  timerArea: { alignItems: 'center', paddingTop: 60, paddingBottom: 40 },
  statusText: { fontSize: 18, color: '#666', marginBottom: 20 },
  progressCircle: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    overflow: 'hidden',
  },
  progressRing: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: '100%',
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
  },
  timerText: { fontSize: 64, fontWeight: '200', color: '#333', fontVariant: ['tabular-nums'] },
  durationText: { fontSize: 14, color: '#999', marginTop: 4 },
  timerControls: { flexDirection: 'row', marginTop: 32, gap: 16 },
  controlBtn: {
    backgroundColor: '#6366f1',
    borderRadius: 16,
    paddingHorizontal: 32,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stopBtn: { backgroundColor: '#ef4444' },
  controlText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  settingsLink: { marginTop: 16 },
  settingsLinkText: { color: '#6366f1', fontSize: 14 },
  settingsPanel: { padding: 24, margin: 16, backgroundColor: '#fff', borderRadius: 16, marginTop: 60 },
  settingsTitle: { fontSize: 20, fontWeight: '600', color: '#333', marginBottom: 24, textAlign: 'center' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  settingLabel: { fontSize: 16, color: '#666' },
  settingControl: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingValue: { fontSize: 16, fontWeight: '600', color: '#333', minWidth: 80, textAlign: 'center' },
  startBtn: {
    backgroundColor: '#6366f1', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 12,
  },
  startBtnText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  statsCard: {
    backgroundColor: '#fff', margin: 16, borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2,
  },
  statsTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 16 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 28, fontWeight: '600', color: '#333', marginTop: 4 },
  statLabel: { fontSize: 12, color: '#999', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: '#eee' },
});