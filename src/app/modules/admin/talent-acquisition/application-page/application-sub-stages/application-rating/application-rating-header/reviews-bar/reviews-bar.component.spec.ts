import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReivewsBarComponent } from './reivews-bar.component';

describe('ReivewsBarComponent', () => {
	let component: ReivewsBarComponent;
	let fixture: ComponentFixture<ReivewsBarComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ReivewsBarComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ReivewsBarComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
