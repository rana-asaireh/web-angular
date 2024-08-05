import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SkillsLanguagesFormItemComponent } from './skills-languages-form-item.component';

describe('SkillsLanguagesFormItemComponent', () => {
	let component: SkillsLanguagesFormItemComponent;
	let fixture: ComponentFixture<SkillsLanguagesFormItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SkillsLanguagesFormItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SkillsLanguagesFormItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
