import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgUnitSubmitFormComponent } from './org-unit-submit-form.component';

describe('OrgUnitSubmitFormComponent', () => {
	let component: OrgUnitSubmitFormComponent;
	let fixture: ComponentFixture<OrgUnitSubmitFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OrgUnitSubmitFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OrgUnitSubmitFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
