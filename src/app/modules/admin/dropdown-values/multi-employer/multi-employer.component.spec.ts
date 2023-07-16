import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiEmployerComponent } from './multi-employer.component';

describe('MultiEmployerComponent', () => {
	let component: MultiEmployerComponent;
	let fixture: ComponentFixture<MultiEmployerComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MultiEmployerComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MultiEmployerComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
