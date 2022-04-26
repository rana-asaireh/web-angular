import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeTalentFormModalComponent } from './employee-talent-form-modal.component';

describe('EmployeeTalentFormModalComponent', () => {
	let component: EmployeeTalentFormModalComponent;
	let fixture: ComponentFixture<EmployeeTalentFormModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EmployeeTalentFormModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EmployeeTalentFormModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
