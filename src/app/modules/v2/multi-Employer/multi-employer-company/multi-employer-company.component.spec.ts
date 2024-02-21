import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiEmployerCompanyComponent } from './multi-employer-company.component';

describe('MultiEmployerCompanyComponent', () => {
	let component: MultiEmployerCompanyComponent;
	let fixture: ComponentFixture<MultiEmployerCompanyComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MultiEmployerCompanyComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MultiEmployerCompanyComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
