<template>
  <router-view></router-view>
</template>
<script setup>

</script>

<style>
html,
body,
#app {
  height: 100%;
  width: 100%;
  padding: 0;
  margin: 0;
  font-family: 'Microsoft YaHei', Arial, sans-serif;
}


html {
  height: 100%;
  font-size: 62.5%; }
  @media (max-width: 93.6875em) {
    html {
      font-size: 56.25%; } }
  @media (max-width: 74.9375em) {
    html {
      font-size: 50%; } }
  @media (max-width: 61.94em) {
    html {
      font-size: 43.75%; } }
  @media (max-width: 47.94em) {
    html {
      font-size: 37.5%; } }

body {
  font-size: 16px;
  font-family: 'Microsoft YaHei', Arial, sans-serif;
  color: #373737;
  line-height: 1.625;
  background-color: #fff;
  font-weight: 400;
  overflow-x: hidden;
  overflow-y: auto; }

h1, .h1, h2, .h2, h3, .h3, h4, .h4, h5, .h5, h6, .h6 {
  font-weight: 700;
  font-family: 'Microsoft YaHei', Arial, sans-serif;
  color: #292323;
  margin-bottom: 15px;
  line-height: 1.18; }
  @media (max-width: 61.94em) {
    h1, .h1, h2, .h2, h3, .h3, h4, .h4, h5, .h5, h6, .h6 {
      line-height: 1.25; } }
  @media (max-width: 47.94em) {
    h1, .h1, h2, .h2, h3, .h3, h4, .h4, h5, .h5, h6, .h6 {
      margin-bottom: 10px; } }

h1, .h1 {
  font-size: 36px; }
  @media (max-width: 74.9375em) {
    h1, .h1 {
      font-size: 30px; } }

h2, .h2 {
  font-size: 33px; }
  @media (max-width: 74.9375em) {
    h2, .h2 {
      font-size: 24px; } }

h3, .h3 {
  font-size: 24px; }
  @media (max-width: 74.9375em) {
    h3, .h3 {
      font-size: 20px; } }

h4, .h4 {
  font-size: 22px; }
  @media (max-width: 74.9375em) {
    h4, .h4 {
      font-size: 18px; } }

h5, .h5 {
  font-size: 20px; }
  @media (max-width: 74.9375em) {
    h5, .h5 {
      font-size: 16px; } }

h6, .h6 {
  font-size: 16px; }

p {
  font-size: 16px;
  color: #373737;
  font-weight: 400;
  margin: 0 0 15px;
  line-height: 1.625; }
  @media (max-width: 47.94em) {
    p {
      margin: 0 0 10px; } }
  p:last-child {
    margin-bottom: 0; }
  p:only-child {
    margin-bottom: 0; }

blockquote:last-child {
  margin-bottom: 0; }

blockquote:only-child {
  margin-bottom: 0; }

strong, b {
  font-weight: bold; }

a {
  color: inherit; }

ul {
  margin: 0;
  padding: 0;
  list-style: none; }

figure {
  margin: 0; }

img {
  max-width: 100%; }

a, button {
  cursor: pointer; }

a:hover {
  color: #ff5151;
  text-decoration: none; }

input[type=number]::-webkit-inner-spin-button,
input[type=number]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0; }

input[type=number] {
  -moz-appearance: textfield; }

a, a:hover, a:focus, a:active, button, button:focus, input, select, textarea, .slick-slide {
  outline: none; }
</style>
