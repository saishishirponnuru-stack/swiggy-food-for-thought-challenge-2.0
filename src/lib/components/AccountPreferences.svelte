<script lang="ts">
  import { act } from '#lib/client.ts';
  import { onMount } from 'svelte';
  let { preferences } = $props();
  let reminders = $state(false),
    minutes = $state(20),
    message = $state(''),
    dietary = $state('all');
  onMount(() => {
    reminders = preferences?.reminders ?? false;
    minutes = preferences?.break_minutes ?? 20;
    dietary = preferences?.dietary ?? 'all';
  });
  async function save() {
    try {
      await act('preference_details', { reminders, break_minutes: minutes, dietary });
      message = 'Your preferences are saved.';
    } catch (e) {
      message = (e as Error).message;
    }
  }
</script>

<section class="panel">
  <h2>Your kind of break.</h2>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      save();
    }}
  >
    <label class="field">
      Usual break length · minutes<input
        type="number"
        min="5"
        max="90"
        bind:value={minutes}
        required
      />
    </label><label class="field">
      Food preference<select bind:value={dietary}>
        <option value="all">All food</option><option value="veg">Vegetarian</option><option
          value="egg"
        >
          Includes egg
        </option><option value="nonveg">Non vegetarian</option>
      </select>
    </label><label>
      <input type="checkbox" bind:checked={reminders} /> Opt in to in-app ready reminders
    </label>
    <p class="muted">
      No push notifications, emails or texts are sent. Ready messages appear in this account.
    </p>
    <button class="secondary">Save preferences</button>
  </form>
  {#if message}<p class="success" role="status">{message}</p>{/if}
</section>
