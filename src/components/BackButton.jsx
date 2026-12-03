import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

export default function BackButton({ fallback = '/explore' }) {
  const router = useRouter();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(fallback);
    }
  };

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={handleBack}
      activeOpacity={0.7}
    >
      <Text style={styles.text}>← Retour</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    marginBottom: 10,
  },
  text: {
    color: '#3157D5',
    fontSize: 16,
    fontWeight: '600',
  },
});