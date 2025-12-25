import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Linking, Alert } from 'react-native';
import { PaywallModal } from '../components/PaywallModal';
import { api } from '../services/api';
import { revenueCatService } from '../services/revenuecat';

// Mock token - in real app, get from auth context
const MOCK_TOKEN = 'mock-token-replace-with-real-auth';

export const CategoryDeepInsightsScreen: React.FC = () => {
  const [isPremium, setIsPremium] = useState<boolean | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    checkPremiumStatus();
  }, []);

  const checkPremiumStatus = async () => {
    try {
      const status = await api.getEntitlementStatus(MOCK_TOKEN);
      setIsPremium(status?.isPremium || false);
      if (!status?.isPremium) {
        setShowPaywall(true);
      }
    } catch (error) {
      console.error('Failed to check premium status:', error);
      setIsPremium(false);
      setShowPaywall(true);
    }
  };

  const handleRestore = async () => {
    try {
      const restored = await revenueCatService.restorePurchases(MOCK_TOKEN);
      if (restored) {
        Alert.alert('Success', 'Premium subscription restored!');
        await checkPremiumStatus();
        setShowPaywall(false);
      } else {
        Alert.alert('No Subscription Found', 'No active subscriptions to restore.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to restore purchases.');
    }
  };

  const handleManageSubscription = () => {
    // Platform-specific subscription management
    Linking.openURL('https://apps.apple.com/account/subscriptions');
  };

  if (isPremium === null) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Category Deep Insights</Text>
      {isPremium ? (
        <View style={styles.content}>
          <Text style={styles.premiumText}>✅ Premium Content Unlocked</Text>
          <Text style={styles.description}>
            This is a placeholder for Category Deep Insights analytics.
          </Text>
        </View>
      ) : (
        <View style={styles.content}>
          <Text style={styles.lockedText}>🔒 Premium Feature</Text>
        </View>
      )}

      <PaywallModal
        visible={showPaywall}
        onClose={() => setShowPaywall(false)}
        onRestore={handleRestore}
        onManageSubscription={handleManageSubscription}
        message="Category Deep Insights is a premium feature. Upgrade to unlock detailed analytics."
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  content: {
    padding: 20,
  },
  premiumText: {
    fontSize: 18,
    color: 'green',
    fontWeight: '600',
    marginBottom: 12,
  },
  lockedText: {
    fontSize: 18,
    color: '#999',
    fontWeight: '600',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});
