import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  RefreshControl,
} from 'react-native';
import {
  Text,
  Card,
  Title,
  Paragraph,
  SegmentedButtons,
  Chip,
  Divider,
} from 'react-native-paper';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { CalculationEngine } from '../utils/calculations';
import { Session, WeeklySummary } from '../types';
import { colors } from '../styles/theme';

const screenWidth = Dimensions.get('window').width;

const DashboardScreen: React.FC = () => {
  const navigation = useNavigation();
  const { userGoals, sessions, isLoading, refreshData } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [weeklySummaries, setWeeklySummaries] = useState<WeeklySummary[]>([]);
  const [chartData, setChartData] = useState<any>(null);

  useEffect(() => {
    generateWeeklySummaries();
  }, [userGoals, sessions]);

  useEffect(() => {
    generateChartData();
  }, [weeklySummaries, selectedPeriod]);

  const generateWeeklySummaries = () => {
    if (!userGoals || !sessions.length) return;

    const currentYear = new Date().getFullYear();
    const currentWeek = CalculationEngine.getWeekNumber(new Date());
    const summaries: WeeklySummary[] = [];

    for (let week = 1; week <= currentWeek; week++) {
      const weekSessions = sessions.filter(s => s.weekNumber === week && s.year === currentYear);
      if (weekSessions.length > 0) {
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

  const generateChartData = () => {
    if (!weeklySummaries.length) return;

    let filteredData = weeklySummaries;
    const currentDate = new Date();

    // Filter data based on selected period
    switch (selectedPeriod) {
      case 'weekly':
        filteredData = weeklySummaries.slice(-4); // Last 4 weeks
        break;
      case 'monthly':
        // Last 4 weeks (approximately 1 month)
        filteredData = weeklySummaries.slice(-4);
        break;
      case 'yearly':
        filteredData = weeklySummaries;
        break;
    }

    // Prepare line chart data (Net Profit Trend)
    const lineData = {
      labels: filteredData.map(s => `W${s.weekNumber}`),
      datasets: [
        {
          data: filteredData.map(s => s.netProfit),
          color: (opacity = 1) => `rgba(46, 125, 50, ${opacity})`, // Green
          strokeWidth: 3,
        },
        {
          data: filteredData.map(s => s.profitTarget),
          color: (opacity = 1) => `rgba(25, 118, 210, ${opacity})`, // Blue
          strokeWidth: 2,
        },
      ],
    };

    // Prepare bar chart data (Wins vs Losses)
    const barData = {
      labels: filteredData.map(s => `W${s.weekNumber}`),
      datasets: [
        {
          data: filteredData.map(s => s.totalWon),
          color: (opacity = 1) => `rgba(46, 125, 50, ${opacity})`, // Green
        },
        {
          data: filteredData.map(s => s.totalLost),
          color: (opacity = 1) => `rgba(211, 47, 47, ${opacity})`, // Red
        },
      ],
    };

    // Prepare pie chart data (Overall Performance)
    const totalWon = weeklySummaries.reduce((sum, s) => sum + s.totalWon, 0);
    const totalLost = weeklySummaries.reduce((sum, s) => sum + s.totalLost, 0);
    const pieData = [
      {
        name: 'Total Won',
        population: totalWon,
        color: colors.profit,
        legendFontColor: colors.text,
        legendFontSize: 12,
      },
      {
        name: 'Total Lost',
        population: totalLost,
        color: colors.loss,
        legendFontColor: colors.text,
        legendFontSize: 12,
      },
    ];

    setChartData({
      line: lineData,
      bar: barData,
      pie: pieData,
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const chartConfig = {
    backgroundColor: colors.surface,
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: colors.profit,
    },
  };

  const getPerformanceInsights = () => {
    if (!weeklySummaries.length) return [];

    const insights = [];
    const recentWeeks = weeklySummaries.slice(-4);
    const avgWeeklyProfit = recentWeeks.reduce((sum, w) => sum + w.netProfit, 0) / recentWeeks.length;
    const targetAchievementRate = recentWeeks.filter(w => w.targetAchieved).length / recentWeeks.length * 100;

    if (avgWeeklyProfit > 0) {
      insights.push({
        type: 'positive',
        text: `You're averaging ${CalculationEngine.formatCurrency(avgWeeklyProfit)} profit per week recently.`,
      });
    } else {
      insights.push({
        type: 'warning',
        text: `Recent average weekly result: ${CalculationEngine.formatCurrency(avgWeeklyProfit)}. Consider reviewing your strategy.`,
      });
    }

    if (targetAchievementRate >= 75) {
      insights.push({
        type: 'positive',
        text: `Excellent! You're achieving your weekly targets ${targetAchievementRate.toFixed(0)}% of the time.`,
      });
    } else if (targetAchievementRate >= 50) {
      insights.push({
        type: 'neutral',
        text: `You're achieving your weekly targets ${targetAchievementRate.toFixed(0)}% of the time. Room for improvement.`,
      });
    } else {
      insights.push({
        type: 'warning',
        text: `You're only achieving your weekly targets ${targetAchievementRate.toFixed(0)}% of the time. Consider adjusting your approach.`,
      });
    }

    return insights;
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!userGoals || !weeklySummaries.length) {
    return (
      <View style={styles.errorContainer}>
        <Text>No data available. Start logging sessions to see your dashboard.</Text>
      </View>
    );
  }

  const insights = getPerformanceInsights();

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Period Selection */}
        <Card style={styles.selectionCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Time Period</Title>
            <SegmentedButtons
              value={selectedPeriod}
              onValueChange={setSelectedPeriod}
              buttons={[
                { value: 'weekly', label: '4 Weeks' },
                { value: 'monthly', label: 'Monthly' },
                { value: 'yearly', label: 'Yearly' },
              ]}
              style={styles.segmentedButtons}
            />
          </Card.Content>
        </Card>

        {/* Key Metrics */}
        <Card style={styles.metricsCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Key Metrics</Title>
            
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Total Sessions</Text>
                <Text style={styles.metricValue}>
                  {weeklySummaries.reduce((sum, w) => sum + w.totalSessions, 0)}
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Avg Weekly Profit</Text>
                <Text style={[
                  styles.metricValue,
                  { color: weeklySummaries.reduce((sum, w) => sum + w.netProfit, 0) / weeklySummaries.length >= 0 ? colors.profit : colors.loss }
                ]}>
                  {CalculationEngine.formatCurrency(
                    weeklySummaries.reduce((sum, w) => sum + w.netProfit, 0) / weeklySummaries.length
                  )}
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Target Achievement</Text>
                <Text style={styles.metricValue}>
                  {((weeklySummaries.filter(w => w.targetAchieved).length / weeklySummaries.length) * 100).toFixed(0)}%
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Stop Loss Hits</Text>
                <Text style={[
                  styles.metricValue,
                  { color: weeklySummaries.filter(w => w.stopLossHit).length > 0 ? colors.loss : colors.profit }
                ]}>
                  {weeklySummaries.filter(w => w.stopLossHit).length}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Net Profit Trend */}
        {chartData && (
          <Card style={styles.chartCard}>
            <Card.Content>
              <Title style={styles.cardTitle}>Net Profit Trend</Title>
              <Paragraph style={styles.chartDescription}>
                Your weekly net profit vs. targets
              </Paragraph>
              <LineChart
                data={chartData.line}
                width={screenWidth - 64}
                height={220}
                chartConfig={chartConfig}
                bezier
                style={styles.chart}
              />
              <View style={styles.legendContainer}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: colors.profit }]} />
                  <Text style={styles.legendText}>Actual Net Profit</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: colors.neutral }]} />
                  <Text style={styles.legendText}>Weekly Target</Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Wins vs Losses */}
        {chartData && (
          <Card style={styles.chartCard}>
            <Card.Content>
              <Title style={styles.cardTitle}>Wins vs Losses</Title>
              <Paragraph style={styles.chartDescription}>
                Weekly winnings vs. losses breakdown
              </Paragraph>
              <BarChart
                data={chartData.bar}
                width={screenWidth - 64}
                height={220}
                chartConfig={chartConfig}
                style={styles.chart}
                yAxisLabel="$"
                yAxisSuffix=""
              />
              <View style={styles.legendContainer}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: colors.profit }]} />
                  <Text style={styles.legendText}>Winnings</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: colors.loss }]} />
                  <Text style={styles.legendText}>Losses</Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Overall Performance */}
        {chartData && (
          <Card style={styles.chartCard}>
            <Card.Content>
              <Title style={styles.cardTitle}>Overall Performance</Title>
              <Paragraph style={styles.chartDescription}>
                Total winnings vs. total losses
              </Paragraph>
              <PieChart
                data={chartData.pie}
                width={screenWidth - 64}
                height={220}
                chartConfig={chartConfig}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="15"
                style={styles.chart}
              />
            </Card.Content>
          </Card>
        )}

        {/* Performance Insights */}
        <Card style={styles.insightsCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Performance Insights</Title>
            
            {insights.map((insight, index) => (
              <View key={index} style={styles.insightItem}>
                <Chip 
                  mode="outlined"
                  textStyle={{ 
                    color: insight.type === 'positive' ? colors.profit : 
                           insight.type === 'warning' ? colors.loss : colors.neutral
                  }}
                  style={styles.insightChip}
                >
                  {insight.type === 'positive' ? '📈' : insight.type === 'warning' ? '⚠️' : '📊'}
                </Chip>
                <Text style={styles.insightText}>{insight.text}</Text>
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Quick Actions */}
        <Card style={styles.actionsCard}>
          <Card.Content>
            <Title style={styles.cardTitle}>Quick Actions</Title>
            
            <View style={styles.actionButtons}>
              <Chip
                mode="outlined"
                onPress={() => navigation.navigate('LogSession' as never)}
                icon="plus"
                style={styles.actionChip}
              >
                Log Session
              </Chip>
              
              <Chip
                mode="outlined"
                onPress={() => navigation.navigate('WeeklySummary' as never)}
                icon="calendar-week"
                style={styles.actionChip}
              >
                Weekly Summary
              </Chip>
            </View>
          </Card.Content>
        </Card>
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
  metricsCard: {
    marginBottom: 16,
    elevation: 4,
  },
  chartCard: {
    marginBottom: 16,
    elevation: 4,
  },
  insightsCard: {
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
    marginBottom: 8,
    color: colors.text,
  },
  chartDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  segmentedButtons: {
    marginTop: 8,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricItem: {
    width: '48%',
    marginBottom: 16,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
    gap: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  insightChip: {
    marginRight: 12,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionChip: {
    marginBottom: 8,
  },
});

export default DashboardScreen;
