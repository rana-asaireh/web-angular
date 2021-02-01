import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgUnitSubmitComponent } from './org-unit-submit.component';

describe('OrgUnitSubmitComponent', () => {
	let component: OrgUnitSubmitComponent;
	let fixture: ComponentFixture<OrgUnitSubmitComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OrgUnitSubmitComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OrgUnitSubmitComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
