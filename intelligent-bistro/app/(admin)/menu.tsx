import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  TextInput,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Image,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAdminStore } from '../../store/adminStore';
import { useTheme, getThemeColors } from '../../contexts/ThemeContext';
import { MenuItem, categories } from '../../data/menuData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminMenu() {
  const router = useRouter();
  const { menuItems, loadMenuItems, addMenuItem, updateMenuItem, deleteMenuItem } = useAdminStore();
  const { theme } = useTheme();
  const colors = getThemeColors(theme);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [imageMode, setImageMode] = useState<'url' | 'file'>('url');
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'burgers',
    image: '',
    tags: '',
    isAvailable: true,
    preparationTime: '',
    rating: '',
    calories: '',
  });

  useEffect(() => {
    loadMenuItems();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setImageMode('url');
    setSelectedImage('');
    setFormData({
      name: '',
      description: '',
      price: '',
      category: 'burgers',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&h=200&fit=crop',
      tags: '',
      isAvailable: true,
      preparationTime: '15',
      rating: '4.5',
      calories: '',
    });
    setModalVisible(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setImageMode('url');
    setSelectedImage(item.image);
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      image: item.image,
      tags: item.tags.join(', '),
      isAvailable: item.isAvailable,
      preparationTime: item.preparationTime.toString(),
      rating: item.rating.toString(),
      calories: item.calories?.toString() || '',
    });
    setModalVisible(true);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 2],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setSelectedImage(uri);
      setFormData({ ...formData, image: uri });
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.price.trim()) {
      Alert.alert('Error', 'Name and price are required');
      return;
    }

    const finalImage = selectedImage || formData.image || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&h=200&fit=crop';

    const itemData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: parseFloat(formData.price) || 0,
      category: formData.category,
      image: finalImage,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
      isAvailable: formData.isAvailable,
      preparationTime: parseInt(formData.preparationTime) || 15,
      rating: parseFloat(formData.rating) || 4.5,
      calories: formData.calories ? parseInt(formData.calories) : undefined,
    };

    if (editingItem) {
      await updateMenuItem(editingItem.id, itemData);
    } else {
      await addMenuItem(itemData);
    }
    setModalVisible(false);
  };

  const handleDelete = (item: MenuItem) => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteMenuItem(item.id) },
      ]
    );
  };

  const getDisplayImage = (item: MenuItem) => {
    if (item.image.startsWith('file://') || item.image.startsWith('content://')) {
      return { uri: item.image };
    }
    return { uri: item.image };
  };

  const renderItem = ({ item }: { item: MenuItem }) => (
    <View style={[styles.itemCard, { backgroundColor: colors.surface }]}>
      <Image source={getDisplayImage(item)} style={styles.itemImage} contentFit="cover" />
      <View style={styles.itemContent}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemName}>{item.name}</Text>
          <View style={[styles.availabilityBadge, { backgroundColor: item.isAvailable ? '#22C55E20' : '#EF444420' }]}>
            <Text style={[styles.availabilityText, { color: item.isAvailable ? '#22C55E' : '#EF4444' }]}>
              {item.isAvailable ? 'Available' : 'Unavailable'}
            </Text>
          </View>
        </View>
        <Text style={styles.itemCategory}>{item.category}</Text>
        <Text style={styles.itemDescription} numberOfLines={2}>{item.description}</Text>
        <View style={styles.itemFooter}>
          <View>
            <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
            <Text style={styles.itemMeta}>{item.preparationTime} min</Text>
          </View>
          <View style={styles.itemActions}>
            <TouchableOpacity style={styles.editBtn} onPress={() => openEditModal(item)}>
              <Ionicons name="pencil" size={18} color="#3B82F6" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item)}>
              <Ionicons name="trash" size={18} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Menu Management</Text>
        <TouchableOpacity onPress={openAddModal}>
          <Ionicons name="add-circle" size={28} color="#C8973A" />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <Text style={styles.statsText}>Total: {menuItems.length} items</Text>
        <Text style={styles.statsText}>
          Available: {menuItems.filter(i => i.isAvailable).length}
        </Text>
      </View>

      {/* List */}
      <FlatList
        data={menuItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Add/Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#71717A" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Name *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, color: '#FAFAFA' }]}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Enter item name"
                placeholderTextColor="#52525B"
              />

              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea, { backgroundColor: colors.background, color: '#FAFAFA' }]}
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                placeholder="Enter description"
                placeholderTextColor="#52525B"
                multiline
                numberOfLines={3}
              />

              <Text style={styles.label}>Price *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, color: '#FAFAFA' }]}
                value={formData.price}
                onChangeText={(text) => setFormData({ ...formData, price: text })}
                placeholder="0.00"
                placeholderTextColor="#52525B"
                keyboardType="decimal-pad"
              />

              <Text style={styles.label}>Category</Text>
              <View style={styles.categoryPicker}>
                {categories.filter(c => c.id !== 'all').map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryOption,
                      formData.category === cat.id && styles.categoryOptionSelected,
                    ]}
                    onPress={() => setFormData({ ...formData, category: cat.id })}
                  >
                    <Text style={[
                      styles.categoryOptionText,
                      formData.category === cat.id && styles.categoryOptionTextSelected,
                    ]}>
                      {cat.icon} {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Image Section */}
              <Text style={styles.label}>Image</Text>
              <View style={styles.imageToggleContainer}>
                <TouchableOpacity
                  style={[styles.imageToggleBtn, imageMode === 'url' && styles.imageToggleBtnActive]}
                  onPress={() => setImageMode('url')}
                >
                  <Ionicons name="link" size={18} color={imageMode === 'url' ? '#09090B' : '#A1A1AA'} />
                  <Text style={[styles.imageToggleText, imageMode === 'url' && styles.imageToggleTextActive]}>
                    URL
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.imageToggleBtn, imageMode === 'file' && styles.imageToggleBtnActive]}
                  onPress={() => setImageMode('file')}
                >
                  <Ionicons name="image" size={18} color={imageMode === 'file' ? '#09090B' : '#A1A1AA'} />
                  <Text style={[styles.imageToggleText, imageMode === 'file' && styles.imageToggleTextActive]}>
                    Choose File
                  </Text>
                </TouchableOpacity>
              </View>

              {imageMode === 'url' ? (
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, color: '#FAFAFA' }]}
                  value={selectedImage || formData.image}
                  onChangeText={(text) => {
                    setSelectedImage(text);
                    setFormData({ ...formData, image: text });
                  }}
                  placeholder="https://example.com/image.jpg"
                  placeholderTextColor="#52525B"
                />
              ) : (
                <View style={styles.imagePickerContainer}>
                  {selectedImage ? (
                    <View style={styles.selectedImageWrapper}>
                      <Image source={{ uri: selectedImage }} style={styles.selectedImagePreview} />
                      <TouchableOpacity
                        style={styles.changeImageBtn}
                        onPress={pickImage}
                      >
                        <Text style={styles.changeImageText}>Change Image</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.imagePickerBtn, { backgroundColor: colors.background }]}
                      onPress={pickImage}
                    >
                      <Ionicons name="cloud-upload-outline" size={40} color="#C8973A" />
                      <Text style={styles.imagePickerText}>Tap to select image</Text>
                      <Text style={styles.imagePickerSubtext}>From your gallery</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              <Text style={styles.label}>Tags (comma separated)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, color: '#FAFAFA' }]}
                value={formData.tags}
                onChangeText={(text) => setFormData({ ...formData, tags: text })}
                placeholder="e.g., bestseller, spicy, veg"
                placeholderTextColor="#52525B"
              />

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <Text style={styles.label}>Prep Time (min)</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.background, color: '#FAFAFA' }]}
                    value={formData.preparationTime}
                    onChangeText={(text) => setFormData({ ...formData, preparationTime: text })}
                    placeholder="15"
                    placeholderTextColor="#52525B"
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.halfInput}>
                  <Text style={styles.label}>Rating</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.background, color: '#FAFAFA' }]}
                    value={formData.rating}
                    onChangeText={(text) => setFormData({ ...formData, rating: text })}
                    placeholder="4.5"
                    placeholderTextColor="#52525B"
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.label}>Available</Text>
                <TouchableOpacity
                  style={[styles.switch, formData.isAvailable && styles.switchActive]}
                  onPress={() => setFormData({ ...formData, isAvailable: !formData.isAvailable })}
                >
                  <View style={[styles.switchThumb, formData.isAvailable && styles.switchThumbActive]} />
                </TouchableOpacity>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.cancelBtn, { borderColor: colors.surfaceBorder }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>{editingItem ? 'Update' : 'Add Item'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerTitle: {
    color: '#FAFAFA',
    fontSize: 18,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  statsText: {
    color: '#71717A',
    fontSize: 13,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  itemCard: {
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  itemImage: {
    width: 100,
    height: 110,
  },
  itemContent: {
    flex: 1,
    padding: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  itemName: {
    color: '#FAFAFA',
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  availabilityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  availabilityText: {
    fontSize: 10,
    fontWeight: '600',
  },
  itemCategory: {
    color: '#C8973A',
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  itemDescription: {
    color: '#71717A',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 8,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  itemPrice: {
    color: '#C8973A',
    fontSize: 16,
    fontWeight: '700',
  },
  itemMeta: {
    color: '#52525B',
    fontSize: 11,
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#3B82F620',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#EF444420',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 34,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#27272A',
  },
  modalTitle: {
    color: '#FAFAFA',
    fontSize: 18,
    fontWeight: '600',
  },
  formContainer: {
    padding: 20,
  },
  label: {
    color: '#A1A1AA',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderRadius: 10,
    padding: 14,
    color: '#FAFAFA',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categoryPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryOption: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#27272A',
    borderWidth: 1,
    borderColor: '#27272A',
  },
  categoryOptionSelected: {
    backgroundColor: '#C8973A',
    borderColor: '#C8973A',
  },
  categoryOptionText: {
    color: '#A1A1AA',
    fontSize: 13,
  },
  categoryOptionTextSelected: {
    color: '#09090B',
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  switch: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#27272A',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  switchActive: {
    backgroundColor: '#22C55E',
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#71717A',
  },
  switchThumbActive: {
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-end',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#A1A1AA',
    fontSize: 15,
    fontWeight: '600',
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#C8973A',
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#09090B',
    fontSize: 15,
    fontWeight: '600',
  },
  // Image picker styles
  imageToggleContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  imageToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#27272A',
    gap: 8,
  },
  imageToggleBtnActive: {
    backgroundColor: '#C8973A',
  },
  imageToggleText: {
    color: '#A1A1AA',
    fontSize: 14,
    fontWeight: '500',
  },
  imageToggleTextActive: {
    color: '#09090B',
    fontWeight: '600',
  },
  imagePickerContainer: {
    marginBottom: 12,
  },
  imagePickerBtn: {
    height: 120,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#C8973A',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  imagePickerText: {
    color: '#FAFAFA',
    fontSize: 14,
    fontWeight: '600',
  },
  imagePickerSubtext: {
    color: '#71717A',
    fontSize: 12,
  },
  selectedImageWrapper: {
    alignItems: 'center',
    gap: 12,
  },
  selectedImagePreview: {
    width: SCREEN_WIDTH - 80,
    height: 150,
    borderRadius: 12,
  },
  changeImageBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#27272A',
    borderRadius: 8,
  },
  changeImageText: {
    color: '#C8973A',
    fontSize: 14,
    fontWeight: '500',
  },
});