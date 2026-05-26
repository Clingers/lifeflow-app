import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMemoStore } from '../store/memoStore';
import { useTaskStore } from '../store/taskStore';
import { usePomodoroStore } from '../store/taskStore';

export default function HomeScreen({ navigation }: { navigation: any }) {
  const { memos, loadMemos } = useMemoStore();
  const { tasks, loadTasks } = useTaskStore();
  const { focusStats, loadStats } = usePomodoroStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([loadMemos(), loadTasks('active'), loadStats()]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const activeTasks = tasks.filter((t) => !t.is_completed);
  const pinnedMemos = memos.filter((m) => m.is_pinned);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* 头部问候 */}
      <View style={styles.header}>
        <Text style={styles.greeting}>LifeFlow</Text>
        <Text style={styles.subtitle}>时间管理与备忘录</Text>
      </View>

      {/* 今日专注统计卡片 */}
      <View style={styles.statsCard}>
        <Text style={styles.cardTitle}>今日专注</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{focusStats?.total_minutes || 0}</Text>
            <Text style={styles.statLabel}>专注分钟</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{focusStats?.completed_pomodoros || 0}</Text>
            <Text style={styles.statLabel}>完成番茄</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{activeTasks.length}</Text>
            <Text style={styles.statLabel}>待办任务</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{memos.length}</Text>
            <Text style={styles.statLabel}>备忘录</Text>
          </View>
        </View>
      </View>

      {/* 快速操作 */}
      <Text style={styles.sectionTitle}>快速操作</Text>
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={[styles.actionCard, { backgroundColor: '#eef2ff' }]}
          onPress={() => navigation.navigate('Timer')}
        >
          <Ionicons name="timer-outline" size={28} color="#6366f1" />
          <Text style={styles.actionText}>开始专注</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionCard, { backgroundColor: '#ecfdf5' }]}
          onPress={() => navigation.navigate('Memos')}
        >
          <Ionicons name="document-text-outline" size={28} color="#10b981" />
          <Text style={styles.actionText}>写备忘录</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionCard, { backgroundColor: '#fef3c7' }]}
          onPress={() => navigation.navigate('Tasks')}
        >
          <Ionicons name="list-outline" size={28} color="#f59e0b" />
          <Text style={styles.actionText}>管理任务</Text>
        </TouchableOpacity>
      </View>

      {/* 置顶备忘录 */}
      {pinnedMemos.length > 0 ? (
        <>
          <Text style={styles.sectionTitle}>📌 置顶备忘录</Text>
          {pinnedMemos.slice(0, 3).map((memo) => (
            <TouchableOpacity
              key={memo.id}
              style={styles.memoCard}
              onPress={() => navigation.navigate('MemoDetail', { memoId: memo.id })}
            >
              <Text style={styles.memoTitle}>{memo.title || '无标题'}</Text>
              {memo.content ? (
                <Text style={styles.memoPreview} numberOfLines={2}>{memo.content}</Text>
              ) : null}
            </TouchableOpacity>
          ))}
        </>
      ) : null}

      {/* 待办任务预览 */}
      {activeTasks.length > 0 ? (
        <>
          <Text style={styles.sectionTitle}>待办任务</Text>
          {activeTasks.slice(0, 5).map((task) => (
            <View key={task.id} style={styles.taskRow}>
              <Ionicons name="ellipse-outline" size={20} color="#ccc" />
              <Text style={styles.taskText}>{task.title}</Text>
            </View>
          ))}
        </>
      ) : null}

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  greeting: { fontSize: 28, fontWeight: '700', color: '#333' },
  subtitle: { fontSize: 14, color: '#999', marginTop: 4 },
  statsCard: {
    backgroundColor: '#fff', margin: 16, borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  cardTitle: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 28, fontWeight: '700', color: '#333' },
  statLabel: { fontSize: 12, color: '#999', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: '#eee' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#333', marginHorizontal: 20, marginTop: 8, marginBottom: 12 },
  quickActions: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 8 },
  actionCard: {
    flex: 1, borderRadius: 14, padding: 16, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 2,
  },
  actionText: { fontSize: 13, fontWeight: '600', color: '#333', marginTop: 8 },
  memoCard: {
    backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 8, borderRadius: 12, padding: 14,
    borderLeftWidth: 3, borderLeftColor: '#f59e0b',
  },
  memoTitle: { fontSize: 15, fontWeight: '600', color: '#333' },
  memoPreview: { fontSize: 13, color: '#666', marginTop: 4, lineHeight: 18 },
  taskRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 10, gap: 10 },
  taskText: { fontSize: 15, color: '#444' },
  bottomSpacer: { height: 40 },
});