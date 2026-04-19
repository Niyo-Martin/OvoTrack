// src/screens/ReportsScreen.js
// ─── Reports & Analytics ────────────────────────────────────────

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Alert,
} from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import COLORS from '../constants/colors';
import Icon from '../components/Icon';
import { useData } from '../context/DataContext';

// ─── Date Helpers ────────────────────────────────────────────────
const getDateStr = (date) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const getWeekNumber = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const week1 = new Date(d.getFullYear(), 0, 4);
  return Math.round(((d - week1) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7) + 1;
};

const getMonthName = (monthIndex) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[monthIndex];
};

// ─── Fade Animation ──────────────────────────────────────────────
function FadeInView({ delay = 0, children, style }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 350, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 350, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

// ─── Simple Bar Chart ────────────────────────────────────────────
function BarChart({ data, color, label }) {
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={chartStyles.container}>
      <Text style={chartStyles.label}>{label}</Text>
      <View style={chartStyles.barsRow}>
        {data.map((item, index) => (
          <View key={index} style={chartStyles.barWrapper}>
            <Text style={chartStyles.barValue}>
              {item.value > 0 ? item.value : ''}
            </Text>
            <View style={chartStyles.barTrack}>
              <View
                style={[
                  chartStyles.barFill,
                  {
                    height: `${Math.max((item.value / maxVal) * 100, 2)}%`,
                    backgroundColor: color,
                  },
                ]}
              />
            </View>
            <Text style={chartStyles.barLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const chartStyles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontFamily: COLORS.fontSemiBold,
    color: COLORS.text,
    marginBottom: 12,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 140,
    gap: 4,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  barValue: {
    fontSize: 10,
    fontFamily: COLORS.fontSemiBold,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  barTrack: {
    width: '70%',
    height: '80%',
    backgroundColor: COLORS.borderLight,
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 6,
  },
  barLabel: {
    fontSize: 10,
    fontFamily: COLORS.fontMedium,
    color: COLORS.textMuted,
    marginTop: 4,
  },
});

// ─── Stat Card ───────────────────────────────────────────────────
function StatCard({ title, value, sub, color }) {
  return (
    <View style={[statStyles.card, color ? { backgroundColor: color } : {}]}>
      <Text style={[statStyles.title, color ? { color: 'rgba(255,255,255,0.85)' } : {}]}>
        {title}
      </Text>
      <Text style={[statStyles.value, color ? { color: '#FFFFFF' } : {}]}>
        {value}
      </Text>
      {sub && (
        <Text style={[statStyles.sub, color ? { color: 'rgba(255,255,255,0.7)' } : {}]}>
          {sub}
        </Text>
      )}
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  title: {
    fontSize: 11,
    fontFamily: COLORS.fontMedium,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  value: {
    fontSize: 22,
    fontFamily: COLORS.fontExtraBold,
    color: COLORS.text,
  },
  sub: {
    fontSize: 11,
    fontFamily: COLORS.fontRegular,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});

// ═══════════════════════════════════════════════════════════════════
// MAIN REPORTS SCREEN
// ═══════════════════════════════════════════════════════════════════
export default function ReportsScreen() {
  const { farmer, productions, sales, costs } = useData();
  const [period, setPeriod] = useState('weekly'); // 'weekly' or 'monthly'
  const [exporting, setExporting] = useState(false);

  // ─── Group data by period ──────────────────────────────────
  const groupedData = (() => {
    if (period === 'weekly') {
      // Group by week number
      const weeks = {};
      productions.forEach((p) => {
        const date = new Date(p.date);
        const weekNum = getWeekNumber(date);
        const key = `W${weekNum}`;
        if (!weeks[key]) weeks[key] = { eggs: 0, broken: 0, defective: 0 };
        weeks[key].eggs += p.total;
        weeks[key].broken += p.broken;
        weeks[key].defective += p.defective;
      });

      const salesWeeks = {};
      sales.forEach((s) => {
        const date = new Date(s.date);
        const weekNum = getWeekNumber(date);
        const key = `W${weekNum}`;
        if (!salesWeeks[key]) salesWeeks[key] = { large: 0, small: 0, revenue: 0 };
        if (s.eggSize === 'Large') salesWeeks[key].large += s.quantity;
        else salesWeeks[key].small += s.quantity;
        salesWeeks[key].revenue += s.quantity * s.price;
      });

      const costsWeeks = {};
      costs.forEach((c) => {
        const date = new Date(c.date);
        const weekNum = getWeekNumber(date);
        const key = `W${weekNum}`;
        if (!costsWeeks[key]) costsWeeks[key] = 0;
        costsWeeks[key] += c.cost;
      });

      return { production: weeks, sales: salesWeeks, costs: costsWeeks };
    } else {
      // Group by month
      const months = {};
      productions.forEach((p) => {
        const date = new Date(p.date);
        const key = getMonthName(date.getMonth());
        if (!months[key]) months[key] = { eggs: 0, broken: 0, defective: 0 };
        months[key].eggs += p.total;
        months[key].broken += p.broken;
        months[key].defective += p.defective;
      });

      const salesMonths = {};
      sales.forEach((s) => {
        const date = new Date(s.date);
        const key = getMonthName(date.getMonth());
        if (!salesMonths[key]) salesMonths[key] = { large: 0, small: 0, revenue: 0 };
        if (s.eggSize === 'Large') salesMonths[key].large += s.quantity;
        else salesMonths[key].small += s.quantity;
        salesMonths[key].revenue += s.quantity * s.price;
      });

      const costsMonths = {};
      costs.forEach((c) => {
        const date = new Date(c.date);
        const key = getMonthName(date.getMonth());
        if (!costsMonths[key]) costsMonths[key] = 0;
        costsMonths[key] += c.cost;
      });

      return { production: months, sales: salesMonths, costs: costsMonths };
    }
  })();

  // ─── Chart data arrays ─────────────────────────────────────
  const productionChartData = Object.entries(groupedData.production)
    .slice(-7)
    .map(([label, data]) => ({
      label,
      value: data.eggs - data.broken - data.defective,
    }));

  const revenueChartData = Object.entries(groupedData.sales)
    .slice(-7)
    .map(([label, data]) => ({
      label,
      value: Math.round(data.revenue),
    }));

  const costsChartData = Object.entries(groupedData.costs)
    .slice(-7)
    .map(([label, data]) => ({
      label,
      value: typeof data === 'number' ? Math.round(data) : 0,
    }));

  // ─── Summary stats ─────────────────────────────────────────
  const totalEggs = productions.reduce((s, p) => s + p.total, 0);
  const totalUsable = productions.reduce((s, p) => s + (p.total - p.broken - p.defective), 0);
  const totalBroken = productions.reduce((s, p) => s + p.broken, 0);
  const totalDefective = productions.reduce((s, p) => s + p.defective, 0);
  const totalTrays = Math.floor(totalUsable / 30);

  const totalSoldEggs = sales.reduce((s, r) => s + r.quantity, 0);
  const totalLarge = sales.filter((s) => s.eggSize === 'Large').reduce((s, r) => s + r.quantity, 0);
  const totalSmall = sales.filter((s) => s.eggSize === 'Small').reduce((s, r) => s + r.quantity, 0);
  const totalRevenue = sales.reduce((s, r) => s + r.quantity * r.price, 0);

  const totalCosts = costs.reduce((s, c) => s + c.cost, 0);
  const totalFeedKg = costs.reduce((s, c) => s + c.qty, 0);
  const profit = totalRevenue - totalCosts;
  const profitMargin = totalRevenue > 0 ? ((profit / totalRevenue) * 100).toFixed(1) : '0';

  // ─── PDF Export ────────────────────────────────────────────
  const generatePDF = async () => {
    setExporting(true);

    const today = new Date();
    const dateStr = `${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}`;

    const html = `
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #1A1A1A; }
          h1 { color: #2D5A3D; font-size: 28px; margin-bottom: 4px; }
          h2 { color: #2D5A3D; font-size: 20px; margin-top: 30px; border-bottom: 2px solid #2D5A3D; padding-bottom: 6px; }
          .subtitle { color: #6B7280; font-size: 14px; margin-bottom: 20px; }
          .date { color: #6B7280; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; }
          th { background-color: #2D5A3D; color: white; padding: 10px 12px; text-align: left; font-size: 13px; }
          td { padding: 10px 12px; border-bottom: 1px solid #E5E1DA; font-size: 13px; }
          tr:nth-child(even) { background-color: #FAF6F0; }
          .stat-grid { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 12px; }
          .stat-box { flex: 1; min-width: 140px; background: #FAF6F0; border-radius: 10px; padding: 14px; }
          .stat-label { font-size: 11px; color: #6B7280; }
          .stat-value { font-size: 22px; font-weight: 800; color: #1A1A1A; }
          .stat-sub { font-size: 11px; color: #9CA3AF; }
          .green { color: #2D5A3D; }
          .red { color: #DC3545; }
          .gold { color: #D4A843; }
          .profit-box { background: #2D5A3D; border-radius: 10px; padding: 16px; color: white; margin-top: 12px; }
          .profit-value { font-size: 28px; font-weight: 800; }
          .profit-label { font-size: 12px; opacity: 0.8; }
          .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #E5E1DA; font-size: 11px; color: #9CA3AF; text-align: center; }
        </style>
      </head>
      <body>
        <h1>OvoTrack Farm Report</h1>
        <p class="subtitle">${farmer.farm} — ${farmer.name}</p>
        <p class="date">Generated: ${dateStr}</p>

        <h2>Production Summary</h2>
        <div class="stat-grid">
          <div class="stat-box">
            <div class="stat-label">Total eggs collected</div>
            <div class="stat-value">${totalEggs.toLocaleString()}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Usable eggs</div>
            <div class="stat-value green">${totalUsable.toLocaleString()}</div>
            <div class="stat-sub">${totalTrays} trays</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Broken</div>
            <div class="stat-value red">${totalBroken}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Defective</div>
            <div class="stat-value red">${totalDefective}</div>
          </div>
        </div>

        ${productions.length > 0 ? `
        <table>
          <tr><th>Date</th><th>Total</th><th>Usable</th><th>Broken</th><th>Defective</th><th>Trays</th></tr>
          ${productions.map((p) => {
            const usable = p.total - p.broken - p.defective;
            return `<tr>
              <td>${p.date}</td>
              <td>${p.total}</td>
              <td>${usable}</td>
              <td>${p.broken}</td>
              <td>${p.defective}</td>
              <td>${Math.floor(usable / 30)}</td>
            </tr>`;
          }).join('')}
        </table>` : '<p>No production records yet.</p>'}

        <h2>Sales Summary</h2>
        <div class="stat-grid">
          <div class="stat-box">
            <div class="stat-label">Total eggs sold</div>
            <div class="stat-value">${totalSoldEggs.toLocaleString()}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Large eggs</div>
            <div class="stat-value">${totalLarge.toLocaleString()}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Small eggs</div>
            <div class="stat-value">${totalSmall.toLocaleString()}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Total revenue</div>
            <div class="stat-value gold">$${totalRevenue.toLocaleString()}</div>
          </div>
        </div>

        ${sales.length > 0 ? `
        <table>
          <tr><th>Date</th><th>Size</th><th>Qty</th><th>Price/Egg</th><th>Total</th></tr>
          ${sales.map((s) => `<tr>
            <td>${s.date}</td>
            <td>${s.eggSize}</td>
            <td>${s.quantity}</td>
            <td>$${s.price}</td>
            <td>$${(s.quantity * s.price).toFixed(2)}</td>
          </tr>`).join('')}
        </table>` : '<p>No sales records yet.</p>'}

        <h2>Costs & Budget</h2>
        <div class="stat-grid">
          <div class="stat-box">
            <div class="stat-label">Total feed costs</div>
            <div class="stat-value red">$${totalCosts.toLocaleString()}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Total feed (kg)</div>
            <div class="stat-value">${totalFeedKg.toLocaleString()}</div>
          </div>
        </div>

        ${costs.length > 0 ? `
        <table>
          <tr><th>Date</th><th>Quantity (kg)</th><th>Cost</th><th>Supplier</th></tr>
          ${costs.map((c) => `<tr>
            <td>${c.date}</td>
            <td>${c.qty}</td>
            <td>$${c.cost.toFixed(2)}</td>
            <td>${c.supplier}</td>
          </tr>`).join('')}
        </table>` : '<p>No cost records yet.</p>'}

        <h2>Profit & Loss</h2>
        <div class="profit-box">
          <div class="profit-label">Net Profit</div>
          <div class="profit-value">$${profit.toLocaleString()}</div>
          <div class="profit-label">Margin: ${profitMargin}%</div>
        </div>
        <div class="stat-grid" style="margin-top: 12px;">
          <div class="stat-box">
            <div class="stat-label">Revenue</div>
            <div class="stat-value green">$${totalRevenue.toLocaleString()}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Costs</div>
            <div class="stat-value red">$${totalCosts.toLocaleString()}</div>
          </div>
        </div>

        <div class="footer">
          OvoTrack — Poultry Farm Management<br/>
          Report generated on ${dateStr}
        </div>
      </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share OvoTrack Report',
        UTI: 'com.adobe.pdf',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to generate PDF');
      console.log('PDF error:', error);
    }

    setExporting(false);
  };

  // ─── Empty State ───────────────────────────────────────────
  const hasData = productions.length > 0 || sales.length > 0 || costs.length > 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <FadeInView delay={0} style={styles.header}>
        <Text style={styles.title}>Reports</Text>
        <TouchableOpacity
          style={styles.exportButton}
          onPress={generatePDF}
          activeOpacity={0.8}
          disabled={exporting}
        >
          <Icon name="save" size={16} color="#FFFFFF" />
          <Text style={styles.exportButtonText}>
            {exporting ? 'Generating...' : 'Export PDF'}
          </Text>
        </TouchableOpacity>
      </FadeInView>

      {/* Period Toggle */}
      <FadeInView delay={60} style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleButton, period === 'weekly' && styles.toggleActive]}
          onPress={() => setPeriod('weekly')}
        >
          <Text style={[styles.toggleText, period === 'weekly' && styles.toggleTextActive]}>
            Weekly
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleButton, period === 'monthly' && styles.toggleActive]}
          onPress={() => setPeriod('monthly')}
        >
          <Text style={[styles.toggleText, period === 'monthly' && styles.toggleTextActive]}>
            Monthly
          </Text>
        </TouchableOpacity>
      </FadeInView>

      <ScrollView showsVerticalScrollIndicator={false}>
        {!hasData ? (
          <FadeInView delay={100} style={styles.emptyState}>
            <Icon name="barChart" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No data to show yet</Text>
            <Text style={styles.emptySubText}>
              Record some eggs, sales, or costs to see your reports
            </Text>
          </FadeInView>
        ) : (
          <>
            {/* ─── Production Section ─────────────────────── */}
            <FadeInView delay={100}>
              <Text style={styles.sectionTitle}>Production</Text>
            </FadeInView>

            <FadeInView delay={150} style={styles.card}>
              {productionChartData.length > 0 ? (
                <BarChart
                  data={productionChartData}
                  color={COLORS.primary}
                  label="Usable eggs per period"
                />
              ) : (
                <Text style={styles.noDataText}>No production data</Text>
              )}
            </FadeInView>

            <FadeInView delay={180} style={styles.statsRow}>
              <StatCard title="Total eggs" value={totalEggs.toLocaleString()} sub={`${totalTrays} trays`} />
              <StatCard title="Usable" value={totalUsable.toLocaleString()} color={COLORS.primary} />
            </FadeInView>

            <FadeInView delay={200} style={styles.statsRow}>
              <StatCard title="Broken" value={totalBroken.toString()} sub="eggs lost" />
              <StatCard title="Defective" value={totalDefective.toString()} sub="eggs lost" />
            </FadeInView>

            {/* ─── Sales Section ───────────────────────────── */}
            <FadeInView delay={250}>
              <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Sales</Text>
            </FadeInView>

            <FadeInView delay={280} style={styles.card}>
              {revenueChartData.length > 0 ? (
                <BarChart
                  data={revenueChartData}
                  color={COLORS.accent}
                  label="Revenue per period (rwf)"
                />
              ) : (
                <Text style={styles.noDataText}>No sales data</Text>
              )}
            </FadeInView>

            <FadeInView delay={310} style={styles.statsRow}>
              <StatCard title="Total sold" value={totalSoldEggs.toLocaleString()} sub="eggs" />
              <StatCard title="Revenue" value={`${totalRevenue.toLocaleString()} rwf`} color={COLORS.accent} />
            </FadeInView>

            <FadeInView delay={330} style={styles.statsRow}>
              <StatCard title="Large eggs" value={totalLarge.toLocaleString()} sub="sold" />
              <StatCard title="Small eggs" value={totalSmall.toLocaleString()} sub="sold" />
            </FadeInView>

            {/* ─── Profit & Loss Section ───────────────────── */}
            <FadeInView delay={380}>
              <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Profit & Loss</Text>
            </FadeInView>

            <FadeInView delay={400} style={styles.card}>
              {costsChartData.length > 0 ? (
                <BarChart
                  data={costsChartData}
                  color={COLORS.danger}
                  label="Feed costs per period ($)"
                />
              ) : (
                <Text style={styles.noDataText}>No cost data</Text>
              )}
            </FadeInView>

            <FadeInView delay={430} style={styles.profitCard}>
              <View style={styles.profitHeader}>
                <Icon name="trendUp" size={18} color="rgba(255,255,255,0.85)" />
                <Text style={styles.profitLabel}>Net Profit</Text>
              </View>
              <Text style={styles.profitValue}>
                rwf {profit.toLocaleString()}
              </Text>
              <Text style={styles.profitMargin}>
                Margin: {profitMargin}%
              </Text>
            </FadeInView>

            <FadeInView delay={450} style={styles.statsRow}>
              <StatCard title="Revenue" value={`${totalRevenue.toLocaleString()} rwf`} color={COLORS.success} />
              <StatCard title="Costs" value={`${totalCosts.toLocaleString()} rwf`} sub={`${totalFeedKg} kg feed`} />
            </FadeInView>
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontFamily: COLORS.fontExtraBold,
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  exportButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  exportButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontFamily: COLORS.fontSemiBold,
  },

  // Toggle
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  toggleActive: {
    backgroundColor: COLORS.primary,
  },
  toggleText: {
    fontSize: 14,
    fontFamily: COLORS.fontSemiBold,
    color: COLORS.textSecondary,
  },
  toggleTextActive: {
    color: COLORS.white,
  },

  // Sections
  sectionTitle: {
    fontSize: 18,
    fontFamily: COLORS.fontBold,
    color: COLORS.text,
    marginBottom: 12,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  noDataText: {
    fontSize: 14,
    fontFamily: COLORS.fontMedium,
    color: COLORS.textMuted,
    textAlign: 'center',
    paddingVertical: 20,
  },

  // Profit card
  profitCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
  },
  profitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  profitLabel: {
    fontSize: 13,
    fontFamily: COLORS.fontMedium,
    color: 'rgba(255,255,255,0.85)',
  },
  profitValue: {
    fontSize: 34,
    fontFamily: COLORS.fontExtraBold,
    color: '#FFFFFF',
  },
  profitMargin: {
    fontSize: 13,
    fontFamily: COLORS.fontMedium,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: COLORS.fontSemiBold,
    color: COLORS.textMuted,
    marginTop: 16,
  },
  emptySubText: {
    fontSize: 13,
    fontFamily: COLORS.fontRegular,
    color: COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
});