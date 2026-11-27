import { Injectable } from '@angular/core';

export interface MenuItem {
  label: string;
  icon: string;
  href?: string;
  children?: MenuItem[];
  badge?: string;
}

export interface MenuSection {
  title: string;
  items: MenuItem[];
}

@Injectable({ providedIn: 'root' })
export class MenuService {
  readonly sections: MenuSection[] = [
    {
      title: 'Principal',
      items: [
        { label: 'Dashboard', icon: 'dashboard', href: '/dashboard' },
      ],
    },
    {
      title: 'Laboratório',
      items: [
        { label: 'Requisições', icon: 'tables', href: '/requisicoes' },
        { label: 'Pacientes', icon: 'users', href: '/pacientes' },
        { label: 'Exames', icon: 'forms', href: '/exames' },
        { label: 'Amostras', icon: 'package', href: '/amostras' },
        { label: 'Médicos', icon: 'user', href: '/medicos' },
      ],
    },
    {
      title: 'Análises',
      items: [
        { label: 'Relatórios', icon: 'chart', href: '/charts' },
      ],
    },
    {
      title: 'Conta',
      items: [
        { label: 'Perfil', icon: 'user', href: '/profile' },
        { label: 'Configurações', icon: 'settings', href: '/settings' },
      ],
    },
  ];
}
