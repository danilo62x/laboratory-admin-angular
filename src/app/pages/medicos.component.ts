import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Medico {
  id: string;
  nome: string;
  crm: string;
  especialidade: string;
  email: string;
  telefone: string;
  requisicoes: number;
  status: string;
}

const ROWS: Medico[] = [
  { id: 'M001', nome: 'Dr. Fábio Alves', crm: 'CRM/SP 123456', especialidade: 'Clínica Médica', email: 'fabio.alves@clinica.com.br', telefone: '(11) 3456-7890', requisicoes: 142, status: 'Ativo' },
  { id: 'M002', nome: 'Dra. Ana Ribeiro', crm: 'CRM/SP 234567', especialidade: 'Endocrinologia', email: 'ana.ribeiro@clinica.com.br', telefone: '(11) 3567-8901', requisicoes: 98, status: 'Ativo' },
  { id: 'M003', nome: 'Dra. Carla Melo', crm: 'CRM/RJ 345678', especialidade: 'Cardiologia', email: 'carla.melo@cardio.com.br', telefone: '(21) 3678-9012', requisicoes: 76, status: 'Ativo' },
  { id: 'M004', nome: 'Dr. Paulo Neto', crm: 'CRM/MG 456789', especialidade: 'Urologia', email: 'paulo.neto@uro.com.br', telefone: '(31) 3789-0123', requisicoes: 54, status: 'Ativo' },
  { id: 'M005', nome: 'Dra. Renata Costa', crm: 'CRM/SP 567890', especialidade: 'Hematologia', email: 'renata.costa@hemo.com.br', telefone: '(11) 3890-1234', requisicoes: 213, status: 'Ativo' },
  { id: 'M006', nome: 'Dr. Marcelo Dias', crm: 'CRM/SP 678901', especialidade: 'Infectologia', email: 'marcelo.dias@infecto.com.br', telefone: '(11) 3901-2345', requisicoes: 67, status: 'Ativo' },
  { id: 'M007', nome: 'Dra. Sofia Lins', crm: 'CRM/BA 789012', especialidade: 'Reumatologia', email: 'sofia.lins@reuma.com.br', telefone: '(71) 3012-3456', requisicoes: 29, status: 'Inativo' },
  { id: 'M008', nome: 'Dr. Tiago Braga', crm: 'CRM/PR 890123', especialidade: 'Clínica Médica', email: 'tiago.braga@geral.com.br', telefone: '(41) 3123-4567', requisicoes: 88, status: 'Ativo' },
];

@Component({
  selector: 'app-medicos',
  standalone: true,
  imports: [FormsModule, CardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-title-sm font-bold text-heading">Médicos</h1>
        <p class="mt-1 text-sm text-muted">Médicos credenciados e solicitantes de exames.</p>
      </div>

      <app-card title="Lista de Médicos" subtitle="Pesquise por nome, CRM ou especialidade" icon="user" [hasHeaderSlot]="true">
        <div card-toolbar class="flex items-center gap-2">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [(ngModel)]="search"
              placeholder="Nome ou CRM..."
              class="h-9 w-48 rounded-lg border border-themed bg-gray-50 pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
          <select
            [(ngModel)]="statusFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos</option>
            <option value="Ativo">Ativo</option>
            <option value="Inativo">Inativo</option>
          </select>
          <button class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white hover:bg-brand-600">
            <app-icon name="plus" [size]="15" /> Novo médico
          </button>
        </div>

        @if (selected().length > 0) {
          <div class="mb-3 flex items-center justify-between rounded-lg bg-brand-50 px-4 py-2 text-sm dark:bg-brand-500/10">
            <span class="font-medium text-brand-700 dark:text-brand-400">
              {{ selected().length }} {{ selected().length === 1 ? 'médico selecionado' : 'médicos selecionados' }}
            </span>
            <div class="flex gap-2">
              <button class="rounded-md border border-brand-300 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100 dark:border-brand-500/40 dark:text-brand-400 dark:hover:bg-brand-500/20">Exportar</button>
              <button class="rounded-md border border-error-300 bg-white px-2.5 py-1 text-xs font-medium text-error-700 hover:bg-error-50 dark:border-error-500/40 dark:bg-transparent dark:text-error-400 dark:hover:bg-error-500/10">Descredenciar</button>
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
                <th class="py-3 pr-4 font-medium">Médico</th>
                <th class="py-3 pr-4 font-medium">CRM</th>
                <th class="py-3 pr-4 font-medium">Especialidade</th>
                <th class="py-3 pr-4 font-medium">E-mail</th>
                <th class="py-3 pr-4 font-medium">Telefone</th>
                <th class="py-3 pr-4 font-medium">Requisições</th>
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
                  <td class="py-3 pr-4">
                    <div class="flex items-center gap-2.5">
                      <span class="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                        {{ initials(row.nome) }}
                      </span>
                      <span class="font-medium text-heading">{{ row.nome }}</span>
                    </div>
                  </td>
                  <td class="py-3 pr-4 font-mono text-xs text-muted">{{ row.crm }}</td>
                  <td class="py-3 pr-4">{{ row.especialidade }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.email }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.telefone }}</td>
                  <td class="py-3 pr-4">
                    <span class="font-semibold text-heading">{{ row.requisicoes }}</span>
                  </td>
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
                  <td colspan="9" class="py-8 text-center text-sm text-muted">Nenhum médico encontrado.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class MedicosPageComponent implements OnInit {
  private ui = inject(UiService);

  initials(name: string): string {
    return (name || '').replace('Dr. ', '').replace('Dra. ', '').split(' ').slice(0, 2).map((w) => w[0] || '').join('');
  }

  search = '';
  statusFilter = '';
  selected = signal<string[]>([]);

  filtered = computed(() => {
    return ROWS.filter((r) => {
      if (this.search && !r.nome.toLowerCase().includes(this.search.toLowerCase()) && !r.crm.toLowerCase().includes(this.search.toLowerCase())) return false;
      if (this.statusFilter && r.status !== this.statusFilter) return false;
      return true;
    });
  });

  allSelected = computed(() => {
    const f = this.filtered();
    return f.length > 0 && f.every((r) => this.selected().includes(r.id));
  });

  ngOnInit() {
    this.ui.setPageTitle('Médicos');
  }

  toggleAll() {
    if (this.allSelected()) this.selected.set([]);
    else this.selected.set(this.filtered().map((r) => r.id));
  }

  toggleRow(id: string) {
    this.selected.update((arr) => (arr.includes(id) ? arr.filter((s) => s !== id) : [...arr, id]));
  }

  statusClass(status: string) {
    if (status === 'Ativo') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    return 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400';
  }
}
