import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTaskStore } from '../store/taskStore';
import { Task } from '../types';

export default function TasksScreen() {
  const { tasks, loading, loadTasks, createTask, toggleTask, deleteTask } = useTaskStore();
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [showInput, setShowInput] = useState(false);

  useEffect(() => {
    loadTasks(filter === 'all' ? undefined : filter);
  }, [filter]);

  const handleAdd = async () => {
    if (!newTaskTitle.trim()) return;
    await createTask(newTaskTitle.trim(), null, 'medium', null);
    setNewTaskTitle('');
    setShowInput(false);
  };

  const handleToggle = (task: Task) => {
    toggleTask(task.id);
  };

  const handleDelete = (task: Task) => {
    Alert.alert('删除任务', `确定删除「${task.title}」？`, [
      { text: '取消', style: 'cancel' },
      { text: '删除', style: 'destructive', onPress: () => deleteTask(task.id) },
    ]);
  };

  const priorityColor = (p: string) => {
    switch (p) {
      case 'high': return '#ef4444';
      case 'low': return '#10b981';
      default: return '#f59e0b';
    }
  };

  const priorityLabel = (p: string) => {
    switch (p) {
      case 'high': return '高';
      case 'low': return '低';
      default: return '中';
    }
  };

  const renderTask = ({ item }: { item: Task }) => (
    <TouchableOpacity
      style={styles.taskCard}
      onLongPress={() => handleDelete(item)}
      onPress={() => handleToggle(item)}
    >
      <View style={styles.taskLeft}>
        <TouchableOpacity onPress={() => handleToggle(item)}>
          <Ionicons
            name={item.is_completed ? 'checkmark-circle' : 'ellipse-outline'}
            size={24}
            color={item.is_completed ? '#10b981' : '#ccc'}
          />
        </TouchableOpacity>
        <View style={styles.taskContent}>
          <Text style={[styles.taskTitle, item.is_completed ? styles.completed : null]}>
            {item.title}
          </Text>
          {item.description ? (
            <Text style={styles.taskDesc} numberOfLines={1}>{item.description}</Text>
          ) : null}
        </View>
      </View>
      <View style={[styles.priorityBadge, { backgroundColor: priorityColor(item.priority) + '20' }]}>
        <Text style={[styles.priorityText, { color: priorityColor(item.priority) }]}>
          {priorityLabel(item.priority)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* 筛选栏 */}
      <View style={styles.filterBar}>
        {(['all', 'active', 'completed'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f ? styles.filterActive : null]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f ? styles.filterTextActive : null]}>
              {f === 'all' ? '全部' : f === 'active' ? '待办' : '已完成'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 新增任务输入框 */}
      {showInput ? (
        <View style={styles.inputBar}>
          <TextInput
            style={styles.taskInput}
            placeholder="输入任务..."
            placeholderTextColor="#ccc"
            value={newTaskTitle}
            onChangeText={setNewTaskTitle}
            autoFocus
            onSubmitEditing={handleAdd}
          />
          <TouchableOpacity onPress={handleAdd} style={styles.confirmBtn}>
            <Ionicons name="checkmark" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setShowInput(false); setNewTaskTitle(''); }} style={styles.cancelBtn}>
            <Ionicons name="close" size={24} color="#999" />
          </TouchableOpacity>
        </View>
      ) : null}

      <FlatList
        data={tasks}
        renderItem={renderTask}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={() => loadTasks(filter === 'all' ? undefined : filter)}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="checkbox-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>暂无任务</Text>
          </View>
        }
      />

      {!showInput ? (
        <TouchableOpacity style={styles.fab} onPress={() => setShowInput(true)}>
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  filterBar: { flexDirection: 'row', padding: 12, gap: 8 },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff' },
  filterActive: { backgroundColor: '#6366f1' },
  filterText: { fontSize: 14, color: '#666' },
  filterTextActive: { color: '#fff', fontWeight: '600' },
  inputBar: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, marginBottom: 8, gap: 8,
  },
  taskInput: {
    flex: 1, backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, height: 44, fontSize: 16, color: '#333',
  },
  confirmBtn: { backgroundColor: '#10b981', borderRadius: 10, width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  cancelBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  list: { paddingHorizontal: 12, paddingBottom: 80 },
  taskCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  taskLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  taskContent: { marginLeft: 10, flex: 1 },
  taskTitle: { fontSize: 16, color: '#333' },
  completed: { textDecorationLine: 'line-through', color: '#ccc' },
  taskDesc: { fontSize: 12, color: '#999', marginTop: 2 },
  priorityBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, marginLeft: 8 },
  priorityText: { fontSize: 12, fontWeight: '600' },
  empty: { alignItems: 'center', marginTop: 100 },
  emptyText: { fontSize: 16, color: '#999', marginTop: 12 },
  fab: {
    position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#6366f1', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#6366f1', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
});