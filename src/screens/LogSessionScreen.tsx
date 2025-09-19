import React, { useState, useEffect } from 'react';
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
  Switch,
  Divider,
  Chip,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Session } from '../types';
import { CalculationEngine } from '../utils/calculations';
import { colors } from '../styles/theme';

const LogSessionScreen: React.FC = () => {
  const navigation = useNavigation();
  const { userGoals, currentWeekTargets, addSession } = useApp();
  const [totalWagered, setTotalWagered] = useState('');
  const [totalWon, setTotalWon] = useState('');
  const [totalLost, setTotalLost] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [useSimpleMode, setUseSimpleMode] = useState(true);
  const [netResult, setNetResult] = useState(0);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    calculateNetResult();
  }, [totalWon, totalLost]);

  useEffect(() => {
    checkStopLossWarning();
  }, [netResult, currentWeekTargets]);

  const calculateNetResult = () => {
    const won = parseFloat(totalWon || '0');
    const lost = parseFloat(totalLost || '0');
    const result = won - lost;
    setNetResult(result);
  };

  const checkStopLossWarning = () => {
    if (currentWeekTargets && netResult < 0) {
      const shouldWarn = CalculationEngine.shouldWarnStopLoss(
        netResult,
        currentWeekTargets.perSessionStopLoss
      );
      setShowWarning(shouldWarn);
    }
  };

  const validateInputs = (): boolean => {
    const wagered = parseFloat(totalWagered);
    const won = parseFloat(totalWon || '0');
    const lost = parseFloat(totalLost || '0');

    if (isNaN(wagered) || wagered <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid amount wagered.');
      return false;
    }

    if (useSimpleMode) {
      // In simple mode, only one of won or lost should be entered
      if (won > 0 && lost > 0) {
        Alert.alert('Invalid Input', 'In simple mode, enter either winnings OR losses, not both.');
        return false;
      }
      if (won === 0 && lost === 0) {
        Alert.alert('Invalid Input', 'Please enter either your winnings or losses.');
        return false;
      }
    } else {
      // In detailed mode, both should be entered
      if (isNaN(won) || won < 0) {
        Alert.alert('Invalid Input', 'Please enter a valid amount won (0 if none).');
        return false;
      }
      if (isNaN(lost) || lost < 0) {
        Alert.alert('Invalid Input', 'Please enter a valid amount lost (0 if none).');
        return false;
      }
    }

    return true;
  };

  const handleSaveSession = async () => {
    if (!validateInputs()) {
      return;
    }

    if (showWarning) {
      Alert.alert(
        'Stop Loss Warning',
        `You've hit your per-session stop loss limit of ${CalculationEngine.formatCurrency(currentWeekTargets?.perSessionStopLoss || 0)}. Consider stopping for today.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Save Anyway', onPress: () => saveSession() },
        ]
      );
      return;
    }

    await saveSession();
  };

  const saveSession = async () => {
    setIsLoading(true);
    try {
      const currentDate = new Date();
      const currentWeek = CalculationEngine.getWeekNumber(currentDate);
      const currentYear = currentDate.getFullYear();

      const session: Session = {
        id: Date.now().toString(),
        date: currentDate,
        totalWagered: parseFloat(totalWagered),
        totalWon: parseFloat(totalWon || '0'),
        totalLost: parseFloat(totalLost || '0'),
        netResult,
        weekNumber: currentWeek,
        year: currentYear,
      };

      await addSession(session);
      
      Alert.alert(
        'Session Saved',
        `Session logged successfully!\nNet Result: ${CalculationEngine.formatCurrency(netResult)}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to save session. Please try again.');
      console.error('Error saving session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getNetResultColor = () => {
    if (netResult > 0) return colors.profit;
    if (netResult < 0) return colors.loss;
    return colors.neutral;
  };

  const getNetResultText = () => {
    if (netResult > 0) return 'Profit';
    if (netResult < 0) return 'Loss';
    return 'Break Even';
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Mode Toggle */}
        <Card style={styles.modeCard}>
          <Card.Content>
            <View style={styles.modeContainer}>
              <Text style={styles.modeLabel}>Entry Mode:</Text>
              <View style={styles.modeToggle}>
                <Text style={[styles.modeText, !useSimpleMode && styles.modeTextActive]}>
                  Simple
                </Text>
                <Switch
                  value={!useSimpleMode}
                  onValueChange={(value) => setUseSimpleMode(!value)}
                  color={colors.profit}
                />
                <Text style={[styles.modeText, useSimpleMode && styles.modeTextActive]}>
                  Detailed
                </Text>
              </View>
            </View>
            <Paragraph style={styles.modeDescription}>
              {useSimpleMode 
                ? 'Enter either your total winnings OR total losses'
                : 'Enter both winnings and losses separately'
              }
            </Paragraph>
          </Card.Content>
        </Card>

        {/* Session Input */}
        <Card style={styles.inputCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Session Details</Title>
            
            <TextInput
              label="Total Amount Wagered ($)"
              value={totalWagered}
              onChangeText={setTotalWagered}
              keyboardType="numeric"
              mode="outlined"
              style={styles.input}
              placeholder="e.g., 500"
            />

            {useSimpleMode ? (
              <>
                <TextInput
                  label="Total Winnings ($)"
                  value={totalWon}
                  onChangeText={setTotalWon}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  placeholder="e.g., 750 (leave 0 if you lost)"
                />
                <Text style={styles.orText}>OR</Text>
                <TextInput
                  label="Total Losses ($)"
                  value={totalLost}
                  onChangeText={setTotalLost}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  placeholder="e.g., 200 (leave 0 if you won)"
                />
              </>
            ) : (
              <>
                <TextInput
                  label="Total Winnings ($)"
                  value={totalWon}
                  onChangeText={setTotalWon}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  placeholder="e.g., 750"
                />
                <TextInput
                  label="Total Losses ($)"
                  value={totalLost}
                  onChangeText={setTotalLost}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  placeholder="e.g., 200"
                />
              </>
            )}
          </Card.Content>
        </Card>

        {/* Real-time Calculation */}
        <Card style={styles.calculationCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Session Result</Title>
            
            <View style={styles.resultContainer}>
              <Text style={styles.resultLabel}>Net Result:</Text>
              <Text style={[styles.resultValue, { color: getNetResultColor() }]}>
                {CalculationEngine.formatCurrency(netResult)}
              </Text>
            </View>

            <Chip 
              mode="outlined"
              textStyle={{ color: getNetResultColor() }}
              style={styles.resultChip}
            >
              {getNetResultText()}
            </Chip>

            {showWarning && (
              <Card style={styles.warningCard}>
                <Card.Content>
                  <Text style={styles.warningText}>
                    ⚠️ Stop Loss Warning: You've reached your per-session stop loss limit of{' '}
                    {CalculationEngine.formatCurrency(currentWeekTargets?.perSessionStopLoss || 0)}.
                    Consider stopping for today.
                  </Text>
                </Card.Content>
              </Card>
            )}
          </Card.Content>
        </Card>

        {/* Current Targets Reference */}
        {currentWeekTargets && (
          <Card style={styles.targetsCard}>
            <Card.Content>
              <Title style={styles.cardTitle}>Current Targets</Title>
              
              <View style={styles.targetRow}>
                <Text style={styles.targetLabel}>Per-Session Profit Target:</Text>
                <Text style={[styles.targetValue, { color: colors.profit }]}>
                  {CalculationEngine.formatCurrency(currentWeekTargets.perSessionProfitTarget)}
                </Text>
              </View>

              <View style={styles.targetRow}>
                <Text style={styles.targetLabel}>Per-Session Stop Loss:</Text>
                <Text style={[styles.targetValue, { color: colors.loss }]}>
                  {CalculationEngine.formatCurrency(currentWeekTargets.perSessionStopLoss)}
                </Text>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.button}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            mode="contained"
            onPress={handleSaveSession}
            style={[styles.button, styles.saveButton]}
            loading={isLoading}
            disabled={isLoading}
          >
            Save Session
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
    padding: 16,
    paddingBottom: 32,
  },
  modeCard: {
    marginBottom: 16,
    elevation: 2,
  },
  modeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  modeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modeText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  modeTextActive: {
    color: colors.profit,
    fontWeight: '600',
  },
  modeDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  inputCard: {
    marginBottom: 16,
    elevation: 4,
  },
  calculationCard: {
    marginBottom: 16,
    elevation: 4,
  },
  targetsCard: {
    marginBottom: 16,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: colors.text,
  },
  input: {
    marginBottom: 16,
  },
  orText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
    marginVertical: 8,
  },
  resultContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  resultValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  resultChip: {
    alignSelf: 'flex-start',
  },
  warningCard: {
    marginTop: 16,
    backgroundColor: '#FFF3E0',
    borderColor: colors.warning,
    borderWidth: 1,
  },
  warningText: {
    color: colors.warning,
    fontSize: 14,
    fontWeight: '500',
  },
  targetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  targetLabel: {
    fontSize: 16,
    color: colors.text,
  },
  targetValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  button: {
    flex: 1,
    marginHorizontal: 8,
  },
  saveButton: {
    backgroundColor: colors.profit,
  },
});

export default LogSessionScreen;
