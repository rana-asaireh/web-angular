import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SkillsLanguagesFormModalComponent } from './skills-languages-form-modal.component';

describe('SkillsLanguagesFormModalComponent', () => {
	let component: SkillsLanguagesFormModalComponent;
	let fixture: ComponentFixture<SkillsLanguagesFormModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SkillsLanguagesFormModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SkillsLanguagesFormModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
