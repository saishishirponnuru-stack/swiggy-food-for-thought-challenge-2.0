<script lang="ts">
  import { untrack } from 'svelte';
  import { time } from '#lib/domain/model.ts';
  type Row = {
    id: string;
    parallel: number;
    walk_in: number;
    paused: boolean;
    bucket_at: string;
    booked_peak: number;
    total_left: number;
    digital_left: number;
  };
  let { rows }: { rows: Row[] } = $props();
  let station = $state(untrack(() => rows[0]?.id ?? ''));
</script>

<section class="panel">
  <div class="section-heading">
    <div>
      <p class="eyebrow">ACTUAL LOCAL COMMITMENTS</p>
      <h2>Committed versus available</h2>
    </div>
    <label class="field">
      Capacity station<select aria-label="Capacity station" bind:value={station}>
        {#each [...new Set(rows.map((r) => r.id))] as id (id)}<option>{id}</option>{/each}
      </select>
    </label>
  </div>
  <p class="muted">
    Next hour, five-minute intervals. Booked is the peak occupied resource count; remaining is the
    lowest free count in each interval. Pending checkout holds count. Paused stations admit nothing.
  </p>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Interval starts</th><th>Resources</th><th>Peak booked</th><th>Total remaining</th><th>
            Digital remaining
          </th><th>Protected allocation</th>
        </tr>
      </thead><tbody>
        {#each rows.filter((r) => r.id === station) as row (row.bucket_at)}<tr>
            <td>{time(row.bucket_at)}</td><td>{row.parallel}</td><td>
              <span
                class="capacity-meter"
                style={`--occupied:${Math.min(100, (row.booked_peak / row.parallel) * 100)}%`}
              >
                {row.booked_peak}
              </span>
            </td><td>{row.paused ? 0 : row.total_left}</td><td>{row.digital_left}</td><td>
              {row.walk_in}
            </td>
          </tr>{/each}
      </tbody>
    </table>
  </div>
  <p class="muted">
    This is a resource snapshot, not a promise for a whole order. Admission still checks every
    required preparation minute, packing and pickup together.
  </p>
</section>
