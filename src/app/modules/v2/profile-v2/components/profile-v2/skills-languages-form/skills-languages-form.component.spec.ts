import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SkillsLanguagesFormComponent } from './skills-languages-form.component';

describe('SkillsLanguagesFormComponent', () => {
	let component: SkillsLanguagesFormComponent;
	let fixture: ComponentFixture<SkillsLanguagesFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SkillsLanguagesFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SkillsLanguagesFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
