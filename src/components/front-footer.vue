<template>
  <footer class="footer footer_bg_color">
      <div class="footer-top">
      </div>
      <div class="footer-middle">
        <div class="footer-middle-left">
            <div class="middle-title">?TalkMsg?</div>
            <div class="middle-context">
                Dream Lights Dark Cosmos
            </div>
        </div>
        <div class="footer-middle-right">
            <div class="middle-card">
                <div class="middle-card-title">商品</div>
                <div class="middle-card-body">
                    <div class="middle-card-body-context">Prices drop</div>
                    <div class="middle-card-body-context">New products</div>
                    <div class="middle-card-body-context">Best sales</div>
                </div>
            </div>
            <div class="middle-card">
                <div class="middle-card-title">关于我们</div>
                <div class="middle-card-body">
                    <div class="middle-card-body-context">Delivery</div>
                    <div class="middle-card-body-context">Legal Notice</div>
                    <div class="middle-card-body-context">About us</div>
                </div>
            </div>
        </div>
      </div>
      <div class="footer-bottom">
         <p class="copyright-text">Copyright &copy; 2026.Company name All rights reserved.</p>
      </div>
  </footer>
</template>
<script setup>
</script>
<style>
.footer_bg_color{
    background: url("@/assets/footer_bg.png") no-repeat;
    background-position: center;
    background-size: 100% 100%;
}


.footer-middle{
    box-sizing: border-box;
    border-top: 1px solid #dee2e6 !important;
    min-height: 10rem;;
    padding: 5rem 2rem;
    display: flex;
    flex-direction: row;
    gap: 2rem;
    align-items: center;
}

.footer-middle-left,.footer-middle-right{
    display: flex;
    -webkit-backdrop-filter: blur(5px);
    backdrop-filter: blur(5px);
    border-radius: 2rem;
    padding: 1rem;
    gap: 10px;
}


.footer-middle-left{
    flex: 1;
    flex-direction: column;
    background: rgba(255, 255, 255, 0.5);
}

.middle-title{
    font-size: 36px;
    font-weight: bold;
    text-align: center;
}

.middle-context{
    text-indent: 2em;
    color: #373737;
}

.footer-middle-right{
    flex: 2;
    flex-direction: row;
    gap: 10px;
    background: rgba(255, 255, 255, 0.85);
}

.middle-card{
    display: flex;
    flex-direction: column;
    border-radius: 5px;
    padding: 10px;
}

.middle-card-title{
    font-size: 24px;
    font-weight: 500;
    text-align: center;
}

.middle-card-body{
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.middle-card-body-context{
    font-size: 16px;
    transition: 0.5s;
}

.middle-card-body-context:hover{
    font-size: 20px;
    font-weight: 600;
    color: #ff5c00;
}

.footer-bottom{
    text-align: center;
    padding: 20px 0;
    box-sizing: border-box;
    border-top: 1px solid #dee2e6 !important;
    background-color: rgb(244, 248, 250, 0.95);
}
</style>