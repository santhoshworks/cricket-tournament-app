export type ConflictStrategy = 'last-write-wins' | 'server-wins' | 'client-wins' | 'manual';

export interface Conflict {
  id: string;
  entityType: string;
  entityId: string;
  localVersion: any;
  serverVersion: any;
  localTimestamp: number;
  serverTimestamp: number;
  resolved: boolean;
  resolution?: any;
}

export class ConflictResolver {
  private conflicts: Map<string, Conflict> = new Map();
  private strategy: ConflictStrategy = 'last-write-wins';

  setStrategy(strategy: ConflictStrategy) {
    this.strategy = strategy;
  }

  detectConflict(
    entityType: string,
    entityId: string,
    localData: any,
    serverData: any
  ): Conflict | null {
    // Check if timestamps differ significantly (conflict exists)
    const localTimestamp = new Date(localData.updated_at || localData.updatedAt).getTime();
    const serverTimestamp = new Date(serverData.updated_at || serverData.updatedAt).getTime();

    // If server and local versions are different
    if (localTimestamp !== serverTimestamp && this.hasDataDifferences(localData, serverData)) {
      const conflict: Conflict = {
        id: `${entityType}-${entityId}-${Date.now()}`,
        entityType,
        entityId,
        localVersion: localData,
        serverVersion: serverData,
        localTimestamp,
        serverTimestamp,
        resolved: false,
      };

      this.conflicts.set(conflict.id, conflict);
      return conflict;
    }

    return null;
  }

  async resolveConflict(conflict: Conflict, strategy?: ConflictStrategy): Promise<any> {
    const resolveStrategy = strategy || this.strategy;

    let resolution: any;

    switch (resolveStrategy) {
      case 'last-write-wins':
        resolution =
          conflict.localTimestamp > conflict.serverTimestamp
            ? conflict.localVersion
            : conflict.serverVersion;
        break;

      case 'server-wins':
        resolution = conflict.serverVersion;
        break;

      case 'client-wins':
        resolution = conflict.localVersion;
        break;

      case 'manual':
        // Store for manual resolution later
        return null;

      default:
        resolution = conflict.serverVersion;
    }

    conflict.resolved = true;
    conflict.resolution = resolution;
    this.conflicts.set(conflict.id, conflict);

    return resolution;
  }

  getUnresolvedConflicts(): Conflict[] {
    return Array.from(this.conflicts.values()).filter((c) => !c.resolved);
  }

  getConflict(id: string): Conflict | undefined {
    return this.conflicts.get(id);
  }

  manualResolve(conflictId: string, resolution: any) {
    const conflict = this.conflicts.get(conflictId);
    if (conflict) {
      conflict.resolved = true;
      conflict.resolution = resolution;
      this.conflicts.set(conflictId, conflict);
      return resolution;
    }
    return null;
  }

  clearResolvedConflicts() {
    for (const [id, conflict] of this.conflicts.entries()) {
      if (conflict.resolved) {
        this.conflicts.delete(id);
      }
    }
  }

  private hasDataDifferences(local: any, server: any): boolean {
    // Simple deep comparison (can be enhanced)
    const localKeys = Object.keys(local).filter((k) => k !== 'updated_at' && k !== 'updatedAt');
    const serverKeys = Object.keys(server).filter(
      (k) => k !== 'updated_at' && k !== 'updatedAt'
    );

    if (localKeys.length !== serverKeys.length) return true;

    for (const key of localKeys) {
      if (JSON.stringify(local[key]) !== JSON.stringify(server[key])) {
        return true;
      }
    }

    return false;
  }

  mergeData(local: any, server: any, preferLocal: string[] = []): any {
    const merged = { ...server };

    for (const key of preferLocal) {
      if (local[key] !== undefined) {
        merged[key] = local[key];
      }
    }

    return merged;
  }
}

export const conflictResolver = new ConflictResolver();
