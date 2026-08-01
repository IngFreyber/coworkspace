import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { BadgeComponent } from '../../shared/ui/badge.component';
import { SPACE_STATUS_TONE } from '../../shared/ui/status-tones';
import { SpaceStore } from '../../core/state/space.store';
import {
  SPACE_FEATURE_LABELS,
  SPACE_STATUS_LABELS,
  SPACE_TYPE_LABELS,
  SpaceFeature,
} from '../../core/models/space.model';

const FEATURE_ICONS: Record<SpaceFeature, string> = {
  wifi: 'wifi',
  projector: 'slideshow',
  whiteboard: 'border_color',
  videoconference: 'videocam',
};

@Component({
  selector: 'app-spaces-list',
  standalone: true,
  imports: [RouterLink, MatIconModule, BadgeComponent, CurrencyPipe],
  templateUrl: './spaces-list.component.html',
})
export class SpacesListComponent {
  private readonly spaceStore = inject(SpaceStore);

  readonly spaces = this.spaceStore.spaces;

  readonly typeLabels = SPACE_TYPE_LABELS;
  readonly statusLabels = SPACE_STATUS_LABELS;
  readonly featureLabels = SPACE_FEATURE_LABELS;
  readonly featureIcons = FEATURE_ICONS;
  readonly statusTone = SPACE_STATUS_TONE;
}
