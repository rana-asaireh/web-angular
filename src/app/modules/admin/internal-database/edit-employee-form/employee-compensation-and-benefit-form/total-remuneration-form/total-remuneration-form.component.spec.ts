import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TotalRemunerationFormComponent } from './total-remuneration-form.component';

describe('TotalRemunerationFormComponent', () => {
	let component: TotalRemunerationFormComponent;
	let fixture: ComponentFixture<TotalRemunerationFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TotalRemunerationFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TotalRemunerationFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
