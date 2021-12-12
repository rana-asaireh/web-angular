import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeTalentFormComponent } from './employee-talent-form.component';

describe('EmployeeTalentFormComponent', () => {
	let component: EmployeeTalentFormComponent;
	let fixture: ComponentFixture<EmployeeTalentFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EmployeeTalentFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EmployeeTalentFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
