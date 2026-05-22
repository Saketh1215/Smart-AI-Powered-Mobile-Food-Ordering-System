import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useChatStore, Message, getQuickReplies } from '../../store/chatStore';
import { useCartStore } from '../../store/cartStore';
import { useTheme, getThemeColors } from '../../contexts/ThemeContext';
import { MenuItem } from '../../data/menuData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ChatScreen() {
  const router = useRouter();
  const { messages, isTyping, sendMessage, clearChat } = useChatStore();
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const cartCount = useCartStore((state) => state.getTotalItems());
  const addItem = useCartStore((state) => state.addItem);
  const { theme } = useTheme();
  const colors = getThemeColors(theme);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim() || isTyping) return;
    sendMessage(inputText.trim());
    setInputText('');
  };

  const handleQuickReply = (text: string) => {
    if (isTyping) return;
    sendMessage(text);
  };

  const handleAddItem = (item: MenuItem) => {
    addItem(item);
    sendMessage(`Add ${item.name}`);
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMenuItem = (item: MenuItem) => (
    <TouchableOpacity
      key={item.id}
      style={[styles.menuItemCard, { backgroundColor: colors.surface }]}
      onPress={() => handleAddItem(item)}
    >
      <Image source={{ uri: item.image }} style={styles.menuItemImage} contentFit="cover" />
      <View style={styles.menuItemInfo}>
        <Text style={styles.menuItemName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.menuItemPrice}>${item.price.toFixed(2)}</Text>
        <Text style={styles.menuItemTime}>{item.preparationTime} min • ⭐ {item.rating}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';

    return (
      <View style={styles.messageContainer}>
        {!isUser && (
          <View style={styles.avatar}>
            <Ionicons name="chatbubble" size={14} color="#C8973A" />
          </View>
        )}

        <View style={[styles.messageWrapper, isUser ? styles.userWrapper : styles.botWrapper]}>
          <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
            <Text style={[styles.messageText, isUser ? styles.userText : styles.botText]}>
              {item.text}
            </Text>
          </View>
          <Text style={styles.timestamp}>{formatTime(item.timestamp)}</Text>
        </View>
      </View>
    );
  };

  const quickReplies = getQuickReplies(cartCount);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <View style={styles.headerContent}>
          <View style={styles.headerIcon}>
            <Ionicons name="sparkles" size={22} color="#C8973A" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Bistro AI</Text>
            <Text style={styles.headerSubtitle}>Powered by AI</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          {cartCount > 0 && (
            <TouchableOpacity
              style={styles.cartBtn}
              onPress={() => router.push('/(app)/cart')}
            >
              <Ionicons name="cart-outline" size={22} color="#FAFAFA" />
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
              </View>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.clearBtn} onPress={clearChat}>
            <Ionicons name="refresh-outline" size={20} color="#71717A" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={48} color="#3F3F46" />
            <Text style={styles.emptyText}>Start a conversation!</Text>
          </View>
        }
        ListFooterComponent={isTyping ? (
          <View style={styles.typingContainer}>
            <View style={styles.avatar}>
              <Ionicons name="restaurant" size={14} color="#C8973A" />
            </View>
            <View style={[styles.bubble, styles.botBubble]}>
              <View style={styles.typingDots}>
                <View style={styles.typingDot} />
                <View style={[styles.typingDot, styles.typingDot2]} />
                <View style={[styles.typingDot, styles.typingDot3]} />
              </View>
            </View>
          </View>
        ) : null}
      />

      {/* Quick Replies */}
      {quickReplies.length > 0 && (
        <View style={[styles.quickRepliesContainer, { backgroundColor: colors.surface }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickRepliesContent}
          >
            {quickReplies.map((text, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.quickReplyChip, { backgroundColor: colors.background }]}
                onPress={() => handleQuickReply(text)}
                disabled={isTyping}
              >
                <Text style={styles.quickReplyText}>{text}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Input */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.inputContainer, { backgroundColor: colors.surface }]}
      >
        <View style={[styles.inputWrapper, { backgroundColor: colors.background }]}>
          <TextInput
            style={styles.input}
            placeholder="What do you feel like eating?"
            placeholderTextColor="#52525B"
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            editable={!isTyping}
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!inputText.trim() || isTyping) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim() || isTyping}
          >
            <Ionicons name="send" size={18} color="#09090B" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#27272A',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(200, 151, 58, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    color: '#FAFAFA',
    fontSize: 17,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#C8973A',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cartBtn: {
    position: 'relative',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#27272A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#C8973A',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: '#09090B',
    fontSize: 10,
    fontWeight: '700',
  },
  clearBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#27272A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  messagesList: {
    flexGrow: 1,
    padding: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 60,
  },
  emptyText: {
    color: '#71717A',
    fontSize: 15,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 14,
    alignItems: 'flex-end',
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#27272A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  messageWrapper: {
    maxWidth: '80%',
  },
  userWrapper: {
    alignItems: 'flex-end',
  },
  botWrapper: {
    alignItems: 'flex-start',
  },
  bubble: {
    padding: 14,
    borderRadius: 16,
  },
  userBubble: {
    backgroundColor: '#C8973A',
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: '#18181B',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  userText: {
    color: '#09090B',
  },
  botText: {
    color: '#FAFAFA',
  },
  timestamp: {
    color: '#52525B',
    fontSize: 10,
    marginTop: 4,
  },
  singleItemContainer: {
    marginTop: 12,
  },
  menuItemCard: {
    width: SCREEN_WIDTH - 100,
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#27272A',
  },
  menuItemImage: {
    width: 70,
    height: 70,
  },
  menuItemInfo: {
    flex: 1,
    padding: 10,
    justifyContent: 'center',
  },
  menuItemName: {
    color: '#FAFAFA',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  menuItemPrice: {
    color: '#C8973A',
    fontSize: 15,
    fontWeight: '700',
  },
  menuItemTime: {
    color: '#71717A',
    fontSize: 11,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C8973A',
    paddingVertical: 10,
    marginTop: 8,
    borderRadius: 8,
    gap: 6,
  },
  addBtnText: {
    color: '#09090B',
    fontSize: 13,
    fontWeight: '600',
  },
  feedbackBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
    backgroundColor: '#27272A',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  feedbackText: {
    color: '#22C55E',
    fontSize: 12,
    fontWeight: '500',
  },
  quickRepliesContainer: {
    borderTopWidth: 1,
    borderTopColor: '#27272A',
    paddingVertical: 10,
  },
  quickRepliesContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  quickReplyChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#3F3F46',
    marginRight: 8,
  },
  quickReplyText: {
    color: '#FAFAFA',
    fontSize: 13,
    fontWeight: '500',
  },
  inputContainer: {
    borderTopWidth: 1,
    borderTopColor: '#27272A',
    padding: 12,
    paddingBottom: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 48,
  },
  input: {
    flex: 1,
    color: '#FAFAFA',
    fontSize: 15,
    maxHeight: 100,
    paddingVertical: 4,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#C8973A',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  sendBtnDisabled: {
    backgroundColor: '#3F3F46',
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 14,
  },
  typingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  typingDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#71717A',
  },
  typingDot2: {
    opacity: 0.7,
  },
  typingDot3: {
    opacity: 0.4,
  },
});