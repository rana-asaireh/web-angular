import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublicPagesLayoutComponent } from './public-pages-layout.component';

describe('PublicPagesLayoutComponent', () => {
	let component: PublicPagesLayoutComponent;
	let fixture: ComponentFixture<PublicPagesLayoutComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PublicPagesLayoutComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PublicPagesLayoutComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
