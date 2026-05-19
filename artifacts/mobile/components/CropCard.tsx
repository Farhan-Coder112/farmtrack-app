import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { Crop } from '@/types';

interface CropCardProps {
  crop: Crop;
  onDelete?: (id: string) => void;
}

const STATUS_COLORS: Record<string, string> = {
  Growing: '#10B981',
  Harvested: '#3B82F6',
  Failed: '#EF4444',
};

const CROP_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  Rice: 'wind',
  Corn: 'sun',
  Wheat: 'sun',
  Tomatoes: 'circle',
  Peppers: 'zap',
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function daysFrom(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return `${diff}d ago`;
}

export function CropCard({ crop, onDelete }: CropCardProps) {
  const colors = useColors();
  const statusColor = STATUS_COLORS[crop.status] ?? colors.primary;
  const iconName = CROP_ICONS[crop.name] ?? 'feather';

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
      <View style={[styles.iconWrap, { backgroundColor: statusColor + '20' }]}>
        <Feather name={iconName} size={22} color={statusColor} />
      </View>
      <View style={styles.info}>
        <View style={styles.row}>
          <Text style={[styles.name, { color: colors.text }]}>{crop.name}</Text>
          <View style={[styles.badge, { backgroundColor: statusColor + '25' }]}>
            <Text style={[styles.badgeText, { color: statusColor }]}>{crop.status}</Text>
          </View>
        </View>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Feather name="calendar" size={11} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>{formatDate(crop.plantedDate)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Feather name="map" size={11} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>{crop.area}</Text>
          </View>
          <Text style={[styles.daysAgo, { color: colors.mutedForeground }]}>{daysFrom(crop.plantedDate)}</Text>
        </View>
      </View>
      {onDelete ? (
        <TouchableOpacity onPress={() => onDelete(crop.id)} style={styles.deleteBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather name="trash-2" size={16} color={colors.destructive} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontSize: 12,
  },
  daysAgo: {
    fontSize: 11,
    marginLeft: 'auto',
  },
  deleteBtn: {
    padding: 4,
  },
});
