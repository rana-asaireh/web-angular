import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InternalDatabasePersonalInformationFormComponent } from './internal-database-personal-information-form.component';

describe('InternalDatabasePersonalInformationFormComponent', () => {
	let component: InternalDatabasePersonalInformationFormComponent;
	let fixture: ComponentFixture<InternalDatabasePersonalInformationFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InternalDatabasePersonalInformationFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InternalDatabasePersonalInformationFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
