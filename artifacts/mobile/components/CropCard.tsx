import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { Crop } from '@/types';

interface CropCardProps {
  crop: Crop;
  onEdit?: (crop: Crop) => void;
  onDelete?: (id: string) => void;
}

const STATUS_COLORS: Record<string, string> = {
  Planted: '#F59E0B',
  Growing: '#10B981',
  Harvest: '#3B82F6',
  Completed: '#8B5CF6',
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
}

function daysFrom(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return `${diff}d ago`;
}

export function CropCard({ crop, onEdit, onDelete }: CropCardProps) {
  const colors = useColors();
  const statusColor = STATUS_COLORS[crop.status] ?? colors.primary;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
      <View style={[styles.iconWrap, { backgroundColor: statusColor + '20' }]}>
        <Feather name="wind" size={22} color={statusColor} />
      </View>
      <View style={styles.info}>
        <View style={styles.row}>
          <Text style={[styles.name, { color: colors.text }]}>{crop.name}</Text>
          {crop.variety ? (
            <Text style={[styles.variety, { color: colors.mutedForeground }]}>{crop.variety}</Text>
          ) : null}
          <View style={[styles.badge, { backgroundColor: statusColor + '25' }]}>
            <Text style={[styles.badgeText, { color: statusColor }]}>{crop.status}</Text>
          </View>
        </View>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Feather name="calendar" size={11} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>{formatDate(crop.plantedDate)}</Text>
          </View>
          {crop.quantityPlanted ? (
            <View style={styles.metaItem}>
              <Feather name="package" size={11} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {crop.quantityPlanted}{crop.unit ? ` ${crop.unit}` : ''}
              </Text>
            </View>
          ) : null}
          {crop.expectedHarvestDate ? (
            <View style={styles.metaItem}>
              <Feather name="scissors" size={11} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>{formatDate(crop.expectedHarvestDate)}</Text>
            </View>
          ) : null}
        </View>
        {crop.notes ? (
          <Text style={[styles.notes, { color: colors.mutedForeground }]} numberOfLines={1}>{crop.notes}</Text>
        ) : null}
      </View>
      <View style={styles.actions}>
        {onEdit ? (
          <TouchableOpacity onPress={() => onEdit(crop)} style={styles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Feather name="edit-2" size={15} color={colors.primary} />
          </TouchableOpacity>
        ) : null}
        {onDelete ? (
          <TouchableOpacity onPress={() => onDelete(crop.id)} style={styles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Feather name="trash-2" size={15} color={colors.destructive} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
    marginTop: 2,
  },
  info: {
    flex: 1,
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
  },
  variety: {
    fontSize: 12,
    fontStyle: 'italic',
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
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontSize: 12,
  },
  notes: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'column',
    gap: 8,
    marginTop: 2,
  },
  actionBtn: {
    padding: 4,
  },
});
