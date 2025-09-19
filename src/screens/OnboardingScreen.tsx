import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  ProgressBar,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { UserGoals } from '../types';
import { colors } from '../styles/theme';

const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation();
  const { setUserGoals, completeOnboarding } = useApp();
  const [currentStep, setCurrentStep] = useState(0);
  const [yearlyProfitGoal, setYearlyProfitGoal] = useState('');
  const [yearlyLossBudget, setYearlyLossBudget] = useState('');
  const [sessionsPerWeek, setSessionsPerWeek] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const steps = [
    {
      title: 'Welcome to Winz',
      description: 'Let\'s set up your goals to help you track your gambling activity and stay on target.',
      content: (
        <View style={styles.stepContent}>
          <Text style={styles.welcomeText}>
            This app will help you:
          </Text>
          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• Track wins and losses</Text>
            <Text style={styles.featureItem}>• Set and enforce loss limits</Text>
            <Text style={styles.featureItem}>• Monitor progress toward profit goals</Text>
            <Text style={styles.featureItem}>• Get insights and adjustments</Text>
          </View>
        </View>
      ),
    },
    {
      title: 'Yearly Profit Goal',
      description: 'What profit do you want to achieve this year?',
      content: (
        <View style={styles.stepContent}>
          <TextInput
            label="Yearly Profit Goal ($)"
            value={yearlyProfitGoal}
            onChangeText={setYearlyProfitGoal}
            keyboardType="numeric"
            mode="outlined"
            style={styles.input}
            placeholder="e.g., 100000"
          />
          <Text style={styles.helpText}>
            This is your target profit for the entire year. The app will break this down into weekly and per-session targets.
          </Text>
        </View>
      ),
    },
    {
      title: 'Maximum Loss Tolerance',
      description: 'What\'s the maximum you\'re willing to lose this year?',
      content: (
        <View style={styles.stepContent}>
          <TextInput
            label="Yearly Loss Budget ($)"
            value={yearlyLossBudget}
            onChangeText={setYearlyLossBudget}
            keyboardType="numeric"
            mode="outlined"
            style={styles.input}
            placeholder="e.g., 20000"
          />
          <Text style={styles.helpText}>
            This is your maximum loss limit for the year. The app will help you stay within this budget by setting weekly and per-session stop-loss limits.
          </Text>
        </View>
      ),
    },
    {
      title: 'Gambling Frequency',
      description: 'How many gambling sessions do you typically have per week?',
      content: (
        <View style={styles.stepContent}>
          <TextInput
            label="Sessions per Week"
            value={sessionsPerWeek}
            onChangeText={setSessionsPerWeek}
            keyboardType="numeric"
            mode="outlined"
            style={styles.input}
            placeholder="e.g., 3"
          />
          <Text style={styles.helpText}>
            This helps us calculate per-session targets. You can always adjust this later.
          </Text>
        </View>
      ),
    },
    {
      title: 'Summary',
      description: 'Let\'s review your goals:',
      content: (
        <View style={styles.stepContent}>
          <Card style={styles.summaryCard}>
            <Card.Content>
              <Title>Your Goals</Title>
              <Paragraph style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Yearly Profit Goal:</Text> ${parseFloat(yearlyProfitGoal || '0').toLocaleString()}
              </Paragraph>
              <Paragraph style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Yearly Loss Budget:</Text> ${parseFloat(yearlyLossBudget || '0').toLocaleString()}
              </Paragraph>
              <Paragraph style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Sessions per Week:</Text> {sessionsPerWeek || '0'}
              </Paragraph>
            </Card.Content>
          </Card>
          <Text style={styles.helpText}>
            The app will calculate your weekly and per-session targets based on these goals.
          </Text>
        </View>
      ),
    },
  ];

  const validateInputs = (): boolean => {
    const profit = parseFloat(yearlyProfitGoal);
    const loss = parseFloat(yearlyLossBudget);
    const sessions = parseInt(sessionsPerWeek);

    if (isNaN(profit) || profit <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid yearly profit goal.');
      return false;
    }

    if (isNaN(loss) || loss <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid yearly loss budget.');
      return false;
    }

    if (isNaN(sessions) || sessions <= 0 || sessions > 7) {
      Alert.alert('Invalid Input', 'Please enter a valid number of sessions per week (1-7).');
      return false;
    }

    return true;
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    if (!validateInputs()) {
      return;
    }

    setIsLoading(true);
    try {
      const userGoals: UserGoals = {
        yearlyProfitGoal: parseFloat(yearlyProfitGoal),
        yearlyLossBudget: parseFloat(yearlyLossBudget),
        sessionsPerWeek: parseInt(sessionsPerWeek),
        setupDate: new Date(),
      };

      await setUserGoals(userGoals);
      await completeOnboarding();
      navigation.navigate('Home' as never);
    } catch (error) {
      Alert.alert('Error', 'Failed to save your goals. Please try again.');
      console.error('Error completing onboarding:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const progress = (currentStep + 1) / steps.length;

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <ProgressBar progress={progress} color={colors.profit} style={styles.progressBar} />
          <Text style={styles.stepCounter}>
            Step {currentStep + 1} of {steps.length}
          </Text>
        </View>

        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.title}>{steps[currentStep].title}</Title>
            <Paragraph style={styles.description}>
              {steps[currentStep].description}
            </Paragraph>
            {steps[currentStep].content}
          </Card.Content>
        </Card>

        <View style={styles.buttonContainer}>
          {currentStep > 0 && (
            <Button
              mode="outlined"
              onPress={handleBack}
              style={styles.button}
              disabled={isLoading}
            >
              Back
            </Button>
          )}
          <Button
            mode="contained"
            onPress={handleNext}
            style={[styles.button, styles.primaryButton]}
            loading={isLoading}
            disabled={isLoading}
          >
            {currentStep === steps.length - 1 ? 'Complete Setup' : 'Next'}
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    marginBottom: 20,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 10,
  },
  stepCounter: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  card: {
    marginBottom: 20,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: colors.text,
  },
  description: {
    fontSize: 16,
    marginBottom: 20,
    color: colors.textSecondary,
  },
  stepContent: {
    marginTop: 10,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: colors.text,
  },
  featureList: {
    marginLeft: 10,
  },
  featureItem: {
    fontSize: 16,
    marginBottom: 8,
    color: colors.text,
  },
  input: {
    marginBottom: 15,
  },
  helpText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  summaryCard: {
    marginBottom: 15,
    backgroundColor: colors.surface,
  },
  summaryItem: {
    marginBottom: 8,
  },
  summaryLabel: {
    fontWeight: '600',
    color: colors.text,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  button: {
    flex: 1,
    marginHorizontal: 5,
  },
  primaryButton: {
    backgroundColor: colors.profit,
  },
});

export default OnboardingScreen;
