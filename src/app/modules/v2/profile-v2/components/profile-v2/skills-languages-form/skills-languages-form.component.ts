import { SkillsLanguagesFormModalComponent } from './skills-languages-form-modal/skills-languages-form-modal.component';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Profile } from '@shared/models/profile.model';
import { JobSeeker } from '@shared/models/applicant';

@Component({
	selector: 'hyr-skills-languages-form',
	templateUrl: './skills-languages-form.component.html',
	styleUrls: ['./skills-languages-form.component.scss'],
})
export class SkillsLanguagesFormComponent {
	@Input() profile!: Profile | JobSeeker;
	@Input() canEdit = false;
	@Output() profileUpdated = new EventEmitter();

	constructor(private modalService: NgbModal) {}

	openSkillModal(): void {
		const skillModal = this.modalService.open(SkillsLanguagesFormModalComponent);
		skillModal.componentInstance.sectionData = { value: this.profile?.skills };
		skillModal.result.then(
			() => {
				this.profileUpdated.emit();
			},
			() => {},
		);
	}
}
