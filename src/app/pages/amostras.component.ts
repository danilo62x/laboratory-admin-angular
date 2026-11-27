import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Amostra {
  id: string;
  protocolo: string;
  paciente: string;
  tipo: string;
  material: string;
  coletadoPor: string;
  dataColeta: string;
  status: string;
}

const ROWS: Amostra[] = [
  { id: 'A001', protocolo: '#1001', paciente: 'Marina Costa', tipo: 'Sangue venoso', material: 'Soro', coletadoPor: 'Enf. Patrícia', dataColeta: '27/06/2026 07:30', status: 'Recebida' },
  { id: 'A002', protocolo: '#1002', paciente: 'Lucas Pereira', tipo: 'Sangue venoso', material: 'Plasma EDTA', coletadoPor: 'Enf. João', dataColeta: '27/06/2026 07:45', status: 'Em análise' },
  { id: 'A003', protocolo: '#1003', paciente: 'Aline Souza', tipo: 'Sangue venoso', material: 'Soro', coletadoPor: 'Enf. Patrícia', dataColeta: '26/06/2026 08:10', status: 'Concluída' },
  { id: 'A004', protocolo: '#1004', paciente: 'Rafael Lima', tipo: 'Sangue venoso', material: 'Soro', coletadoPor: 'Enf. Marcos', dataColeta: '26/06/2026 09:00', status: 'Coletada' },
  { id: 'A005', protocolo: '#1005', paciente: 'Bianca Rocha', tipo: 'Urina', material: 'Jato médio', coletadoPor: 'Enf. João', dataColeta: '25/06/2026 07:20', status: 'Descartada' },
  { id: 'A006', protocolo: '#1006', paciente: 'Carlos Mendes', tipo: 'Sangue venoso', material: 'Plasma citrato', coletadoPor: 'Enf. Patrícia', dataColeta: '25/06/2026 08:35', status: 'Em análise' },
  { id: 'A007', protocolo: '#1007', paciente: 'Fernanda Dias', tipo: 'Sangue venoso', material: 'Soro', coletadoPor: 'Enf. Marcos', dataColeta: '24/06/2026 07:50', status: 'Coletada' },
  { id: 'A008', protocolo: '#1008', paciente: 'Gustavo Teixeira', tipo: 'Sangue venoso', material: 'Soro', coletadoPor: 'Enf. João', dataColeta: '24/06/2026 09:15', status: 'Concluída' },
  { id: 'A009', protocolo: '#1009', paciente: 'Helena Barros', tipo: 'Sangue venoso', material: 'Soro', coletadoPor: 'Enf. Patrícia', dataColeta: '23/06/2026 07:30', status: 'Concluída' },
  { id: 'A010', protocolo: '#1010', paciente: 'Igor Fonseca', tipo: 'Sangue venoso', material: 'Plasma EDTA', coletadoPor: 'Enf. Marcos', dataColeta: '23/06/2026 08:00', status: 'Em análise' },
];

@Component({
  selector: 'app-amostras',
  standalone: true,
  imports: [FormsModule, CardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-title-sm font-bold text-heading">Amostras</h1>
        <p class="mt-1 text-sm text-muted">Rastreabilidade e controle de amostras biológicas.</p>
      </div>

      <app-card title="Controle de Amostras" subtitle="Pesquise por paciente ou protocolo e filtre por status" icon="package" [hasHeaderSlot]="true">
        <div card-toolbar class="flex items-center gap-2">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [(ngModel)]="search"
              placeholder="Paciente ou protocolo..."
              class="h-9 w-52 rounded-lg border border-themed bg-gray-50 pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
          <select
            [(ngModel)]="statusFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos os status</option>
            <option value="Coletada">Coletada</option>
            <option value="Recebida">Recebida</option>
            <option value="Em análise">Em análise</option>
            <option value="Concluída">Concluída</option>
            <option value="Descartada">Descartada</option>
          </select>
          <button class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white hover:bg-brand-600">
            <app-icon name="plus" [size]="15" /> Registrar amostra
          </button>
        </div>

        @if (selected().length > 0) {
          <div class="mb-3 flex items-center justify-between rounded-lg bg-brand-50 px-4 py-2 text-sm dark:bg-brand-500/10">
            <span class="font-medium text-brand-700 dark:text-brand-400">
              {{ selected().length }} {{ selected().length === 1 ? 'amostra selecionada' : 'amostras selecionadas' }}
            </span>
            <div class="flex gap-2">
              <button class="rounded-md border border-brand-300 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100 dark:border-brand-500/40 dark:text-brand-400 dark:hover:bg-brand-500/20">Exportar</button>
              <button class="rounded-md border border-error-300 bg-white px-2.5 py-1 text-xs font-medium text-error-700 hover:bg-error-50 dark:border-error-500/40 dark:bg-transparent dark:text-error-400 dark:hover:bg-error-500/10">Descartar</button>
            </div>
          </div>
        }

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-themed text-xs uppercase tracking-wide text-muted">
              <tr>
                <th class="w-12 py-3">
                  <input type="checkbox" [checked]="allSelected()" (change)="toggleAll()" class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800" />
                </th>
                <th class="py-3 pr-4 font-medium">ID</th>
                <th class="py-3 pr-4 font-medium">Protocolo</th>
                <th class="py-3 pr-4 font-medium">Paciente</th>
                <th class="py-3 pr-4 font-medium">Tipo</th>
                <th class="py-3 pr-4 font-medium">Material</th>
                <th class="py-3 pr-4 font-medium">Coletado por</th>
                <th class="py-3 pr-4 font-medium">Data coleta</th>
                <th class="py-3 pr-4 font-medium">Status</th>
                <th class="py-3 pr-4 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-themed">
              @for (row of filtered(); track row.id) {
                <tr class="text-body">
                  <td class="py-3">
                    <input type="checkbox" [checked]="selected().includes(row.id)" (change)="toggleRow(row.id)" class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800" />
                  </td>
                  <td class="py-3 pr-4 font-mono text-xs text-muted">{{ row.id }}</td>
                  <td class="py-3 pr-4 font-mono text-xs text-brand-600 dark:text-brand-400">{{ row.protocolo }}</td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.paciente }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.tipo }}</td>
                  <td class="py-3 pr-4">{{ row.material }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.coletadoPor }}</td>
                  <td class="py-3 pr-4 text-muted text-xs">{{ row.dataColeta }}</td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="statusClass(row.status)">{{ row.status }}</span>
                  </td>
                  <td class="py-3 pr-4">
                    <div class="flex items-center justify-end gap-1">
                      <button class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-500 dark:hover:bg-gray-800"><app-icon name="eye" [size]="16" /></button>
                      <button class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-500 dark:hover:bg-gray-800"><app-icon name="edit" [size]="16" /></button>
                      <button class="rounded-md p-1.5 text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/15"><app-icon name="trash" [size]="16" /></button>
                    </div>
                  </td>
                </tr>
              }
              @if (filtered().length === 0) {
                <tr>
                  <td colspan="10" class="py-8 text-center text-sm text-muted">Nenhuma amostra encontrada.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class AmostrasPageComponent implements OnInit {
  private ui = inject(UiService);

  search = '';
  statusFilter = '';
  selected = signal<string[]>([]);

  filtered = computed(() => {
    return ROWS.filter((r) => {
      if (this.search && !r.paciente.toLowerCase().includes(this.search.toLowerCase()) && !r.protocolo.includes(this.search)) return false;
      if (this.statusFilter && r.status !== this.statusFilter) return false;
      return true;
    });
  });

  allSelected = computed(() => {
    const f = this.filtered();
    return f.length > 0 && f.every((r) => this.selected().includes(r.id));
  });

  ngOnInit() {
    this.ui.setPageTitle('Amostras');
  }

  toggleAll() {
    if (this.allSelected()) this.selected.set([]);
    else this.selected.set(this.filtered().map((r) => r.id));
  }

  toggleRow(id: string) {
    this.selected.update((arr) => (arr.includes(id) ? arr.filter((s) => s !== id) : [...arr, id]));
  }

  statusClass(status: string) {
    if (status === 'Concluída') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    if (status === 'Em análise') return 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400';
    if (status === 'Recebida') return 'bg-blue-light-50 text-blue-light-700 dark:bg-blue-light-500/15 dark:text-blue-light-500';
    if (status === 'Coletada') return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    return 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400';
  }
}
