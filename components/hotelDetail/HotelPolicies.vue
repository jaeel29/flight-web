<template>
	<div class="hotel-section" id="policies">
		<h2>Property Policies</h2>
		<div class="policies-content">
			<div class="policy-section">
				<h3>Check-in/Check-out</h3>
				<p>Check-in: {{ policies?.checkin || '3:00 PM' }}</p>
				<p>Check-out: {{ policies?.checkout || '11:00 AM' }}</p>
			</div>
			<div class="policy-section">
				<h3>Pet Policy</h3>
				<p>{{ policies?.pets || 'Pets are not allowed' }}</p>
			</div>
			<div class="policy-section">
				<h3>Smoking Policy</h3>
				<p>{{ policies?.smoking || 'No smoking allowed in rooms' }}</p>
			</div>
			<div class="policies-placeholder">
				<p>Detailed policies coming soon</p>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
// Props
interface Props {
	policies?: {
		checkin?: string;
		checkout?: string;
		pets?: string;
		smoking?: string;
	};
}

const props = defineProps<Props>();
</script>

<style scoped lang="scss">
.hotel-section {
	max-width: 1000px;
	margin: 48px auto;

	h2 {
		font-family: var(--font-libre);
		font-size: 24px;
		color: var(--headline-color);
		margin-bottom: 24px;
		font-weight: 600;
	}
}

.policies-content {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
	gap: 24px;

	.policy-section {
		h3 {
			color: var(--headline-color);
			margin-bottom: 12px;
		}

		p {
			color: var(--body-color);
			margin-bottom: 8px;

			&:last-child {
				margin-bottom: 0;
			}
		}
	}

	.policies-placeholder {
		grid-column: 1 / -1;
		background: var(--neutral-100);
		padding: 40px;
		border-radius: 8px;
		text-align: center;
		color: var(--body-color);
		margin-top: 24px;
	}
}

// Mobile styles
@media (max-width: 768px) {
	.policies-content {
		grid-template-columns: 1fr;
		gap: 16px;
	}
}
</style>