import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Municipio } from '../../models/municipio.model';
import { MunicipioService } from '../../services/municipio.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit {

  private municipioService = inject(MunicipioService);

  readonly municipio = signal<Municipio | null>(null);

  ngOnInit(): void {
    this.municipioService.buscarMunicipioInicial().subscribe({
      next: (municipio) => this.municipio.set(municipio),
      error: () => this.municipio.set(null),
    });
  }
}
