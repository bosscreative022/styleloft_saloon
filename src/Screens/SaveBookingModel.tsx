import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from 'react-native';

interface Props {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const SaveBookingModel: React.FC<Props> = ({
  visible,
  onClose,
  onConfirm,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
    >
      <View style={styles.overlay}>
        {/* Bottom Sheet */}
        <View style={styles.sheet}>

          {/* Drag Indicator */}
          <View style={styles.drag} />

          {/* Check Icon */}
          <View style={styles.iconWrapper}>
            <Text style={styles.check}>✓</Text>
          </View>

          {/* Text */}
          <Text style={styles.title}>Save this booking?</Text>
          <Text style={styles.subtitle}>
            Your appointment for Haircut & Styling will be saved to your list.
          </Text>

          {/* Primary Button */}
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={onConfirm}
          >
            <Text style={styles.primaryText}>SAVE BOOKING</Text>
          </TouchableOpacity>

          {/* Cancel */}
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancel}>Cancel</Text>
          </TouchableOpacity>

        </View>
      </View>
    </Modal>
  );
};

export default SaveBookingModel;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },

  sheet: {
    backgroundColor: '#121212',
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 30,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
  },

  drag: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#333',
    alignSelf: 'center',
    marginBottom: 20,
  },

  iconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#D4AF37',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 14,
  },

  check: {
    color: '#D4AF37',
    fontSize: 28,
    fontWeight: '700',
  },

  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
  },

  subtitle: {
    color: '#9a9a9a',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 22,
    lineHeight: 18,
  },

  primaryButton: {
    backgroundColor: '#D4AF37',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 14,
  },

  primaryText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  cancel: {
    color: '#aaa',
    fontSize: 14,
    textAlign: 'center',
  },
});
