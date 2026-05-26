import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useMemoStore } from '../store/memoStore';

export default function MemoEditScreen({ route, navigation }: { route: any; navigation: any }) {
  const memoId = route.params?.memoId;
  const isEdit = !!memoId;
  const { memos, createMemo, updateMemo, deleteMemo } = useMemoStore();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');

  useEffect(() => {
    if (isEdit) {
      const memo = memos.find((m) => m.id === memoId);
      if (memo) {
        setTitle(memo.title);
        setContent(memo.content);
        setTags(memo.tags);
      }
    }
  }, [memoId]);

  const handleSave = async () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert('提示', '标题或内容不能为空');
      return;
    }
    try {
      if (isEdit) {
        const memo = memos.find((m) => m.id === memoId);
        await updateMemo(memoId, title, content, tags, memo?.is_pinned || 0);
      } else {
        await createMemo(title, content, tags);
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('错误', '保存失败');
    }
  };

  const handleDelete = () => {
    Alert.alert('删除', '确定删除此备忘录？', [
      { text: '取消', style: 'cancel' },
      { text: '删除', style: 'destructive', onPress: async () => {
        await deleteMemo(memoId);
        navigation.goBack();
      }},
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TextInput
          style={styles.titleInput}
          placeholder="标题"
          placeholderTextColor="#ccc"
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={styles.tagInput}
          placeholder="标签（用逗号分隔）"
          placeholderTextColor="#ccc"
          value={tags}
          onChangeText={setTags}
        />
        <TextInput
          style={styles.contentInput}
          placeholder="开始写点什么..."
          placeholderTextColor="#ccc"
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
        />
      </ScrollView>

      <View style={styles.bottomBar}>
        {isEdit ? (
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Text style={styles.deleteText}>删除</Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveText}>保存</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scroll: { padding: 16, paddingBottom: 100 },
  titleInput: { fontSize: 24, fontWeight: '600', color: '#333', marginBottom: 8 },
  tagInput: { fontSize: 14, color: '#6366f1', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 8 },
  contentInput: { fontSize: 16, color: '#444', lineHeight: 24, minHeight: 300 },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', padding: 16, backgroundColor: '#fff',
    borderTopWidth: 1, borderTopColor: '#eee',
  },
  saveBtn: { flex: 1, backgroundColor: '#6366f1', borderRadius: 10, padding: 14, alignItems: 'center', marginLeft: 8 },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  deleteBtn: { backgroundColor: '#fee2e2', borderRadius: 10, padding: 14, paddingHorizontal: 24 },
  deleteText: { color: '#ef4444', fontSize: 16, fontWeight: '600' },
});