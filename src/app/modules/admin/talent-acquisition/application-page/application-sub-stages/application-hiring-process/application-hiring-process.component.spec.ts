import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationHiringProcessComponent } from './application-hiring-process.component';

describe('ApplicationHiringProcessComponent', () => {
	let component: ApplicationHiringProcessComponent;
	let fixture: ComponentFixture<ApplicationHiringProcessComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicationHiringProcessComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicationHiringProcessComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
