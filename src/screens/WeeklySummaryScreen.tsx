import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import {
  Text,
  Card,
  Title,
  Paragraph,
  Button,
  Chip,
  ProgressBar,
  Divider,
  SegmentedButtons,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { CalculationEngine } from '../utils/calculations';
import { WeeklySummary } from '../types';
import { colors } from '../styles/theme';

const WeeklySummaryScreen: React.FC = () => {
  const navigation = useNavigation();
  const { userGoals, sessions, isLoading, refreshData } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState('current');
  const [weeklySummaries, setWeeklySummaries] = useState<WeeklySummary[]>([]);
  const [currentSummary, setCurrentSummary] = useState<WeeklySummary | null>(null);

  useEffect(() => {
    generateWeeklySummaries();
  }, [userGoals, sessions]);

  useEffect(() => {
    if (selectedWeek === 'current' && weeklySummaries.length > 0) {
      setCurrentSummary(weeklySummaries[weeklySummaries.length - 1]);
    } else if (selectedWeek !== 'current') {
      const weekNum = parseInt(selectedWeek);
      const summary = weeklySummaries.find(s => s.weekNumber === weekNum);
      setCurrentSummary(summary || null);
    }
  }, [selectedWeek, weeklySummaries]);

  const generateWeeklySummaries = () => {
    if (!userGoals || !sessions.length) return;

    const currentYear = new Date().getFullYear();
    const currentWeek = CalculationEngine.getWeekNumber(new Date());
    const summaries: WeeklySummary[] = [];

    // Generate summaries for all weeks with sessions
    const weeksWithSessions = new Set(sessions.map(s => s.weekNumber));
    
    for (let week = 1; week <= currentWeek; week++) {
      if (weeksWithSessions.has(week)) {
        const summary = CalculationEngine.generateWeeklySummary(
          week,
          currentYear,
          sessions,
          userGoals
        );
        summaries.push(summary);
      }
    }

    setWeeklySummaries(summaries);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const getWeekOptions = () => {
    const options = [{ value: 'current', label: 'Current Week' }];
    
    weeklySummaries.forEach(summary => {
      if (summary.weekNumber !== weeklySummaries[weeklySummaries.length - 1]?.weekNumber) {
        options.push({
          value: summary.weekNumber.toString(),
          label: `Week ${summary.weekNumber}`
        });
      }
    });

    return options;
  };

  const getStatusColor = (value: number, target: number, isLoss: boolean = false) => {
    if (isLoss) {
      return value >= target ? colors.loss : colors.warning;
    }
    return value >= target ? colors.profit : colors.warning;
  };

  const getStatusText = (value: number, target: number, isLoss: boolean = false) => {
    if (isLoss) {
      return value >= target ? 'Stop Loss Hit!' : 'Within Limit';
    }
    return value >= target ? 'Target Achieved!' : 'Below Target';
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!userGoals || !currentSummary) {
    return (
      <View style={styles.errorContainer}>
        <Text>No weekly data available. Start logging sessions to see summaries.</Text>
        <Button
          mode="contained"
          onPress={() => navigation.navigate('LogSession' as never)}
          style={styles.actionButton}
        >
          Log First Session
        </Button>
      </View>
    );
  }

  const weeklyProgress = Math.max(0, (currentSummary.netProfit / currentSummary.profitTarget) * 100);
  const lossProgress = Math.max(0, (Math.abs(currentSummary.netProfit) / currentSummary.stopLossLimit) * 100);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Week Selection */}
        <Card style={styles.selectionCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Select Week</Title>
            <SegmentedButtons
              value={selectedWeek}
              onValueChange={setSelectedWeek}
              buttons={getWeekOptions()}
              style={styles.segmentedButtons}
            />
          </Card.Content>
        </Card>

        {/* Week Overview */}
        <Card style={styles.overviewCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>
              Week {currentSummary.weekNumber} Summary
            </Title>
            
            <View style={styles.overviewRow}>
              <Text style={styles.overviewLabel}>Net Result:</Text>
              <Text style={[
                styles.overviewValue,
                { color: currentSummary.netProfit >= 0 ? colors.profit : colors.loss }
              ]}>
                {CalculationEngine.formatCurrency(currentSummary.netProfit)}
              </Text>
            </View>

            <View style={styles.overviewRow}>
              <Text style={styles.overviewLabel}>Sessions:</Text>
              <Text style={styles.overviewValue}>{currentSummary.totalSessions}</Text>
            </View>

            <View style={styles.overviewRow}>
              <Text style={styles.overviewLabel}>Total Wagered:</Text>
              <Text style={styles.overviewValue}>
                {CalculationEngine.formatCurrency(currentSummary.totalWagered)}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Progress Tracking */}
        <Card style={styles.progressCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Goal Progress</Title>
            
            <View style={styles.progressContainer}>
              <Text style={styles.progressLabel}>Weekly Profit Target</Text>
              <ProgressBar 
                progress={weeklyProgress / 100} 
                color={colors.profit}
                style={styles.progressBar}
              />
              <Text style={styles.progressText}>
                {CalculationEngine.formatCurrency(currentSummary.netProfit)} / {CalculationEngine.formatCurrency(currentSummary.profitTarget)}
                ({CalculationEngine.calculateGoalProgress(currentSummary.netProfit, currentSummary.profitTarget).toFixed(1)}%)
              </Text>
            </View>

            <View style={styles.progressContainer}>
              <Text style={styles.progressLabel}>Stop Loss Limit</Text>
              <ProgressBar 
                progress={lossProgress / 100} 
                color={colors.loss}
                style={styles.progressBar}
              />
              <Text style={styles.progressText}>
                {CalculationEngine.formatCurrency(Math.abs(currentSummary.netProfit))} / {CalculationEngine.formatCurrency(currentSummary.stopLossLimit)}
                ({CalculationEngine.calculateGoalProgress(Math.abs(currentSummary.netProfit), currentSummary.stopLossLimit).toFixed(1)}%)
              </Text>
            </View>

            <View style={styles.chipContainer}>
              <Chip 
                mode="outlined"
                textStyle={{ 
                  color: getStatusColor(currentSummary.netProfit, currentSummary.profitTarget)
                }}
              >
                {getStatusText(currentSummary.netProfit, currentSummary.profitTarget)}
              </Chip>
              
              {currentSummary.netProfit < 0 && (
                <Chip 
                  mode="outlined"
                  textStyle={{ 
                    color: getStatusColor(Math.abs(currentSummary.netProfit), currentSummary.stopLossLimit, true)
                  }}
                >
                  {getStatusText(Math.abs(currentSummary.netProfit), currentSummary.stopLossLimit, true)}
                </Chip>
              )}
            </View>
          </Card.Content>
        </Card>

        {/* Detailed Breakdown */}
        <Card style={styles.breakdownCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Detailed Breakdown</Title>
            
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Total Won:</Text>
              <Text style={[styles.breakdownValue, { color: colors.profit }]}>
                {CalculationEngine.formatCurrency(currentSummary.totalWon)}
              </Text>
            </View>

            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Total Lost:</Text>
              <Text style={[styles.breakdownValue, { color: colors.loss }]}>
                {CalculationEngine.formatCurrency(currentSummary.totalLost)}
              </Text>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Weekly Target:</Text>
              <Text style={[styles.breakdownValue, { color: colors.profit }]}>
                {CalculationEngine.formatCurrency(currentSummary.profitTarget)}
              </Text>
            </View>

            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Stop Loss Limit:</Text>
              <Text style={[styles.breakdownValue, { color: colors.loss }]}>
                {CalculationEngine.formatCurrency(currentSummary.stopLossLimit)}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Year-to-Date Context */}
        <Card style={styles.contextCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Year-to-Date Context</Title>
            
            <View style={styles.contextRow}>
              <Text style={styles.contextLabel}>Year-to-Date Net:</Text>
              <Text style={[
                styles.contextValue,
                { color: currentSummary.yearToDateNet >= 0 ? colors.profit : colors.loss }
              ]}>
                {CalculationEngine.formatCurrency(currentSummary.yearToDateNet)}
              </Text>
            </View>

            <View style={styles.contextRow}>
              <Text style={styles.contextLabel}>Weeks Remaining:</Text>
              <Text style={styles.contextValue}>{currentSummary.weeksRemaining}</Text>
            </View>

            <View style={styles.contextRow}>
              <Text style={styles.contextLabel}>Adjusted Weekly Target:</Text>
              <Text style={[styles.contextValue, { color: colors.profit }]}>
                {CalculationEngine.formatCurrency(currentSummary.adjustedWeeklyTarget)}
              </Text>
            </View>

            <View style={styles.contextRow}>
              <Text style={styles.contextLabel}>Adjusted Stop Loss:</Text>
              <Text style={[styles.contextValue, { color: colors.loss }]}>
                {CalculationEngine.formatCurrency(currentSummary.adjustedWeeklyStopLoss)}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Insights */}
        <Card style={styles.insightsCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Insights & Adjustments</Title>
            
            <Paragraph style={styles.insightText}>
              {currentSummary.targetAchieved 
                ? "🎉 Great job! You've achieved your weekly profit target. Keep up the momentum!"
                : currentSummary.netProfit > 0
                ? "📈 You're making progress toward your weekly target. Stay focused on your goals."
                : "📉 This week was challenging. Review your strategy and consider the adjusted targets for next week."
              }
            </Paragraph>

            <Paragraph style={styles.insightText}>
              {currentSummary.stopLossHit
                ? "⚠️ You've hit your stop loss limit this week. Consider taking a break and reviewing your approach."
                : "✅ You stayed within your loss limits this week. Good risk management!"
              }
            </Paragraph>

            <Paragraph style={styles.insightText}>
              Next week's targets have been adjusted based on your year-to-date performance to help you stay on track for your yearly goals.
            </Paragraph>
          </Card.Content>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('LogSession' as never)}
            style={[styles.actionButton, { backgroundColor: colors.profit }]}
            icon="plus"
          >
            Log New Session
          </Button>

          <Button
            mode="outlined"
            onPress={() => navigation.navigate('Dashboard' as never)}
            style={styles.actionButton}
            icon="chart-line"
          >
            View Dashboard
          </Button>
        </View>
      </ScrollView>
    </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  selectionCard: {
    marginBottom: 16,
    elevation: 2,
  },
  overviewCard: {
    marginBottom: 16,
    elevation: 4,
  },
  progressCard: {
    marginBottom: 16,
    elevation: 4,
  },
  breakdownCard: {
    marginBottom: 16,
    elevation: 4,
  },
  contextCard: {
    marginBottom: 16,
    elevation: 4,
  },
  insightsCard: {
    marginBottom: 16,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: colors.text,
  },
  segmentedButtons: {
    marginTop: 8,
  },
  overviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  overviewLabel: {
    fontSize: 16,
    color: colors.text,
  },
  overviewValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  progressText: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'right',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  breakdownLabel: {
    fontSize: 16,
    color: colors.text,
  },
  breakdownValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  divider: {
    marginVertical: 12,
  },
  contextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  contextLabel: {
    fontSize: 16,
    color: colors.text,
  },
  contextValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  insightText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 12,
    lineHeight: 20,
  },
  actionContainer: {
    gap: 12,
  },
  actionButton: {
    marginBottom: 8,
  },
});

export default WeeklySummaryScreen;
