import { TagsModalComponent } from './tags-modal/tags-modal.component';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-tags',
	templateUrl: './tags.component.html',
	styleUrls: ['./tags.component.scss'],
})
export class TagsComponent extends ProfileBaseComponent {
	@Input() fields: any;
	sectionExisted = true;

	schema = {
		tags: { existed: false, type: 'tags' },
	};
	openModal(): void {
		super.openModal(TagsModalComponent, 'tags');
	}
}
