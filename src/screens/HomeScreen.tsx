import React, { useEffect, useState } from 'react';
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
  FAB,
  ProgressBar,
  Chip,
  Divider,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { CalculationEngine } from '../utils/calculations';
import { colors } from '../styles/theme';

const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const { 
    userGoals, 
    sessions, 
    currentWeekTargets, 
    isLoading, 
    refreshData 
  } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [currentWeekSummary, setCurrentWeekSummary] = useState<any>(null);

  useEffect(() => {
    if (userGoals && sessions) {
      const currentWeek = CalculationEngine.getWeekNumber(new Date());
      const currentYear = new Date().getFullYear();
      const summary = CalculationEngine.generateWeeklySummary(
        currentWeek,
        currentYear,
        sessions,
        userGoals
      );
      setCurrentWeekSummary(summary);
    }
  }, [userGoals, sessions]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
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

  if (!userGoals || !currentWeekTargets) {
    return (
      <View style={styles.errorContainer}>
        <Text>Unable to load your goals. Please restart the app.</Text>
      </View>
    );
  }

  const weeklyProgress = currentWeekSummary 
    ? Math.max(0, (currentWeekSummary.netProfit / currentWeekSummary.profitTarget) * 100)
    : 0;

  const lossProgress = currentWeekSummary
    ? Math.max(0, (Math.abs(currentWeekSummary.netProfit) / currentWeekSummary.stopLossLimit) * 100)
    : 0;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Current Week Status */}
        <Card style={styles.statusCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>This Week's Status</Title>
            
            {currentWeekSummary && (
              <>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Net Profit/Loss:</Text>
                  <Text style={[
                    styles.statusValue,
                    { color: currentWeekSummary.netProfit >= 0 ? colors.profit : colors.loss }
                  ]}>
                    {CalculationEngine.formatCurrency(currentWeekSummary.netProfit)}
                  </Text>
                </View>

                <View style={styles.progressContainer}>
                  <Text style={styles.progressLabel}>Progress to Weekly Target</Text>
                  <ProgressBar 
                    progress={weeklyProgress / 100} 
                    color={colors.profit}
                    style={styles.progressBar}
                  />
                  <Text style={styles.progressText}>
                    {CalculationEngine.formatCurrency(currentWeekSummary.netProfit)} / {CalculationEngine.formatCurrency(currentWeekSummary.profitTarget)}
                  </Text>
                </View>

                <View style={styles.progressContainer}>
                  <Text style={styles.progressLabel}>Loss Limit Usage</Text>
                  <ProgressBar 
                    progress={lossProgress / 100} 
                    color={colors.loss}
                    style={styles.progressBar}
                  />
                  <Text style={styles.progressText}>
                    {CalculationEngine.formatCurrency(Math.abs(currentWeekSummary.netProfit))} / {CalculationEngine.formatCurrency(currentWeekSummary.stopLossLimit)}
                  </Text>
                </View>

                <View style={styles.chipContainer}>
                  <Chip 
                    mode="outlined"
                    textStyle={{ 
                      color: getStatusColor(currentWeekSummary.netProfit, currentWeekSummary.profitTarget)
                    }}
                  >
                    {getStatusText(currentWeekSummary.netProfit, currentWeekSummary.profitTarget)}
                  </Chip>
                  
                  {currentWeekSummary.netProfit < 0 && (
                    <Chip 
                      mode="outlined"
                      textStyle={{ 
                        color: getStatusColor(Math.abs(currentWeekSummary.netProfit), currentWeekSummary.stopLossLimit, true)
                      }}
                    >
                      {getStatusText(Math.abs(currentWeekSummary.netProfit), currentWeekSummary.stopLossLimit, true)}
                    </Chip>
                  )}
                </View>
              </>
            )}
          </Card.Content>
        </Card>

        {/* Current Targets */}
        <Card style={styles.targetsCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Current Targets</Title>
            
            <View style={styles.targetRow}>
              <Text style={styles.targetLabel}>Weekly Profit Target:</Text>
              <Text style={[styles.targetValue, { color: colors.profit }]}>
                {CalculationEngine.formatCurrency(currentWeekTargets.weeklyProfitTarget)}
              </Text>
            </View>

            <View style={styles.targetRow}>
              <Text style={styles.targetLabel}>Weekly Stop Loss:</Text>
              <Text style={[styles.targetValue, { color: colors.loss }]}>
                {CalculationEngine.formatCurrency(currentWeekTargets.weeklyStopLoss)}
              </Text>
            </View>

            <Divider style={styles.divider} />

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

        {/* Year-to-Date Summary */}
        {currentWeekSummary && (
          <Card style={styles.summaryCard}>
            <Card.Content>
              <Title style={styles.cardTitle}>Year-to-Date Summary</Title>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Won:</Text>
                <Text style={[styles.summaryValue, { color: colors.profit }]}>
                  {CalculationEngine.formatCurrency(currentWeekSummary.yearToDateProfit)}
                </Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Lost:</Text>
                <Text style={[styles.summaryValue, { color: colors.loss }]}>
                  {CalculationEngine.formatCurrency(currentWeekSummary.yearToDateLoss)}
                </Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Net Result:</Text>
                <Text style={[
                  styles.summaryValue,
                  { color: currentWeekSummary.yearToDateNet >= 0 ? colors.profit : colors.loss }
                ]}>
                  {CalculationEngine.formatCurrency(currentWeekSummary.yearToDateNet)}
                </Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Weeks Remaining:</Text>
                <Text style={styles.summaryValue}>
                  {currentWeekSummary.weeksRemaining}
                </Text>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Quick Actions */}
        <Card style={styles.actionsCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Quick Actions</Title>
            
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

            <Button
              mode="outlined"
              onPress={() => navigation.navigate('WeeklySummary' as never)}
              style={styles.actionButton}
              icon="calendar-week"
            >
              Weekly Summary
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => navigation.navigate('LogSession' as never)}
        label="Log Session"
      />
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
    paddingBottom: 100,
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
  statusCard: {
    marginBottom: 16,
    elevation: 4,
  },
  targetsCard: {
    marginBottom: 16,
    elevation: 4,
  },
  summaryCard: {
    marginBottom: 16,
    elevation: 4,
  },
  actionsCard: {
    marginBottom: 16,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: colors.text,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusLabel: {
    fontSize: 16,
    color: colors.text,
  },
  statusValue: {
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
  divider: {
    marginVertical: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 16,
    color: colors.text,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  actionButton: {
    marginBottom: 12,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: colors.profit,
  },
});

export default HomeScreen;
