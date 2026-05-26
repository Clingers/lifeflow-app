import React, { useState, useEffect, useCallback } from 'react';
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
import { useMemoStore } from '../store/memoStore';
import { Memo } from '../types';

export default function MemosScreen({ navigation }: { navigation: any }) {
  const { memos, loading, loadMemos, searchMemos, deleteMemo, togglePin } = useMemoStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    loadMemos();
  }, []);

  const handleSearch = useCallback((text: string) => {
    setSearchQuery(text);
    if (text.trim()) {
      searchMemos(text);
    } else {
      loadMemos();
    }
  }, []);

  const handleDelete = (memo: Memo) => {
    Alert.alert('删除备忘录', `确定删除「${memo.title || '无标题'}」？`, [
      { text: '取消', style: 'cancel' },
      { text: '删除', style: 'destructive', onPress: () => deleteMemo(memo.id) },
    ]);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  const renderMemo = ({ item }: { item: Memo }) => (
    <TouchableOpacity
      style={[styles.memoCard, item.is_pinned ? styles.pinnedCard : null]}
      onPress={() => navigation.navigate('MemoEdit', { memoId: item.id })}
      onLongPress={() => handleDelete(item)}
    >
      <View style={styles.memoHeader}>
        <Text style={styles.memoTitle} numberOfLines={1}>
          {item.is_pinned ? '📌 ' : ''}{item.title || '无标题'}
        </Text>
        <TouchableOpacity onPress={() => togglePin(item.id)}>
          <Ionicons
            name={item.is_pinned ? 'pin' : 'pin-outline'}
            size={18}
            color={item.is_pinned ? '#f59e0b' : '#999'}
          />
        </TouchableOpacity>
      </View>
      {item.content ? (
        <Text style={styles.memoContent} numberOfLines={2}>
          {item.content}
        </Text>
      ) : null}
      <View style={styles.memoFooter}>
        <Text style={styles.memoDate}>{formatDate(item.updated_at)}</Text>
        {item.tags ? (
          <View style={styles.tagRow}>
            {item.tags.split(',').map((tag, i) => (
              <View key={i} style={styles.tag}>
                <Text style={styles.tagText}>{tag.trim()}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="搜索备忘录..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Ionicons name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        ) : null}
      </View>

      <FlatList
        data={memos}
        renderItem={renderMemo}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={() => loadMemos()}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>暂无备忘录</Text>
            <Text style={styles.emptySubText}>点击右下角 + 创建</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('MemoEdit', {})}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 16, color: '#333' },
  list: { paddingHorizontal: 12, paddingBottom: 80 },
  memoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  pinnedCard: { borderLeftWidth: 3, borderLeftColor: '#f59e0b' },
  memoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  memoTitle: { fontSize: 16, fontWeight: '600', color: '#333', flex: 1 },
  memoContent: { fontSize: 14, color: '#666', marginTop: 6, lineHeight: 20 },
  memoFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  memoDate: { fontSize: 12, color: '#999' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap' },
  tag: { backgroundColor: '#eef2ff', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, marginLeft: 4 },
  tagText: { fontSize: 11, color: '#6366f1' },
  empty: { alignItems: 'center', marginTop: 100 },
  emptyText: { fontSize: 16, color: '#999', marginTop: 12 },
  emptySubText: { fontSize: 14, color: '#ccc', marginTop: 4 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
});